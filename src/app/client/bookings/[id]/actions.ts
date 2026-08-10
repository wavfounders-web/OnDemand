"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { createDepositCheckoutSession, createFinalCheckoutSession } from "@/lib/services/checkout";
import { cancelBookingByClient, BookingError } from "@/lib/services/booking";
import { submitReview } from "@/lib/services/review";
import { raiseDispute } from "@/lib/services/dispute";
import { cancelBookingSchema, submitReviewSchema, raiseDisputeSchema } from "@/lib/validations/booking";
import { validateUploadedFile, IMAGE_UPLOAD_OPTIONS } from "@/lib/validations/file-upload";
import { uploadPublicFile, buildStoragePath, STORAGE_BUCKETS } from "@/lib/services/storage";

export interface FormActionState {
  error?: string;
  success?: boolean;
}

async function requireClientId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.isClient) throw new Error("Not authenticated as a client.");
  return session.user.id;
}

export async function payDepositAction(bookingId: string): Promise<void> {
  const clientId = await requireClientId();
  const url = await createDepositCheckoutSession(bookingId, clientId);
  redirect(url);
}

export async function payFinalAction(bookingId: string): Promise<void> {
  const clientId = await requireClientId();
  const url = await createFinalCheckoutSession(bookingId, clientId);
  redirect(url);
}

export async function cancelBookingAction(
  bookingId: string,
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const clientId = await requireClientId();
  const parsed = cancelBookingSchema.safeParse({ bookingId, reason: formData.get("reason") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  try {
    await cancelBookingByClient(bookingId, clientId, parsed.data.reason);
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/client/bookings/${bookingId}`);
  return { success: true };
}

export async function submitReviewAction(
  bookingId: string,
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const clientId = await requireClientId();
  const parsed = submitReviewSchema.safeParse({
    bookingId,
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  try {
    await submitReview({ bookingId, reviewerId: clientId, rating: parsed.data.rating, comment: parsed.data.comment });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/client/bookings/${bookingId}`);
  return { success: true };
}

export async function raiseDisputeAction(
  bookingId: string,
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const clientId = await requireClientId();
  const parsed = raiseDisputeSchema.safeParse({
    bookingId,
    reason: formData.get("reason"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const photoFiles = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const photos: string[] = [];
  for (const file of photoFiles.slice(0, 4)) {
    const validationError = await validateUploadedFile(file, IMAGE_UPLOAD_OPTIONS);
    if (validationError) return { error: validationError };
    try {
      const path = buildStoragePath(clientId, "dispute", file);
      const url = await uploadPublicFile(STORAGE_BUCKETS.bookingPhotos, path, file);
      photos.push(url);
    } catch {
      return { error: "Could not upload your photos. Please try again." };
    }
  }

  try {
    await raiseDispute({
      bookingId,
      raisedById: clientId,
      reason: parsed.data.reason,
      description: parsed.data.description,
      photos,
    });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/client/bookings/${bookingId}`);
  return { success: true };
}
