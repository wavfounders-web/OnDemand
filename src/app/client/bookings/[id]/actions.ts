"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { createDepositCheckoutSession, createFinalCheckoutSession } from "@/lib/services/checkout";
import { cancelBookingByClient, BookingError } from "@/lib/services/booking";
import { submitReview } from "@/lib/services/review";
import { raiseDispute } from "@/lib/services/dispute";
import { cancelBookingSchema, submitReviewSchema, raiseDisputeSchema } from "@/lib/validations/booking";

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

  try {
    await raiseDispute({ bookingId, raisedById: clientId, reason: parsed.data.reason, description: parsed.data.description });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/client/bookings/${bookingId}`);
  return { success: true };
}
