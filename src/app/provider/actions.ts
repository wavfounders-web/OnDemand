"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  acceptBookingRequest,
  updateJobStatus,
  cancelBookingByProvider,
  BookingError,
} from "@/lib/services/booking";
import { declineAndCascade } from "@/lib/services/dispatch";
import { validateUploadedFile, IMAGE_UPLOAD_OPTIONS } from "@/lib/validations/file-upload";
import { uploadPublicFile, buildStoragePath, STORAGE_BUCKETS } from "@/lib/services/storage";

export interface FormActionState {
  error?: string;
  success?: boolean;
}

async function requireProviderId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.providerProfileId) throw new Error("Not authenticated as a provider.");
  return session.user.providerProfileId;
}

export async function toggleAvailabilityAction(): Promise<void> {
  const providerId = await requireProviderId();
  // Atomic flip at the database level — a read-then-write here would race on a
  // double-click (both reads see the same value, both writes land the same way).
  await prisma.$executeRaw`UPDATE "ProviderProfile" SET available = NOT available WHERE id = ${providerId}`;
  revalidatePath("/provider/dashboard");
}

export async function acceptRequestAction(bookingId: string): Promise<void> {
  const providerId = await requireProviderId();
  await acceptBookingRequest(bookingId, providerId);
  revalidatePath("/provider/requests");
  revalidatePath(`/provider/jobs/${bookingId}`);
}

export async function declineRequestAction(bookingId: string): Promise<void> {
  const providerId = await requireProviderId();
  await declineAndCascade(bookingId, providerId);
  revalidatePath("/provider/requests");
}

export async function updateJobStatusAction(
  bookingId: string,
  nextStatus: "ON_THE_WAY" | "IN_PROGRESS" | "COMPLETED"
): Promise<void> {
  const providerId = await requireProviderId();
  await updateJobStatus(bookingId, providerId, nextStatus);
  revalidatePath(`/provider/jobs/${bookingId}`);
  revalidatePath("/provider/jobs");
}

export async function completeJobWithPhotosAction(
  bookingId: string,
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const providerId = await requireProviderId();

  const photoFiles = formData
    .getAll("afterPhotos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  if (photoFiles.length === 0) {
    return { error: "Add at least one photo of the finished job." };
  }

  const afterPhotos: string[] = [];
  for (const file of photoFiles.slice(0, 5)) {
    const validationError = await validateUploadedFile(file, IMAGE_UPLOAD_OPTIONS);
    if (validationError) return { error: validationError };
    try {
      const path = buildStoragePath(providerId, "after", file);
      const url = await uploadPublicFile(STORAGE_BUCKETS.bookingPhotos, path, file);
      afterPhotos.push(url);
    } catch {
      return { error: "Could not upload your photos. Please try again." };
    }
  }

  try {
    await updateJobStatus(bookingId, providerId, "COMPLETED", afterPhotos);
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/provider/jobs/${bookingId}`);
  revalidatePath("/provider/jobs");
  return { success: true };
}

export async function cancelJobAction(
  bookingId: string,
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const providerId = await requireProviderId();
  const reason = formData.get("reason");
  if (typeof reason !== "string" || reason.trim().length < 3) {
    return { error: "Add a short cancellation reason." };
  }

  try {
    await cancelBookingByProvider(bookingId, providerId, reason.trim());
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/provider/jobs/${bookingId}`);
  return { success: true };
}
