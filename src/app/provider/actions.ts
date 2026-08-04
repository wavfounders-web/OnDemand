"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  acceptBookingRequest,
  declineBookingRequest,
  updateJobStatus,
  cancelBookingByProvider,
  BookingError,
} from "@/lib/services/booking";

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
  const provider = await prisma.providerProfile.findUniqueOrThrow({ where: { id: providerId } });
  await prisma.providerProfile.update({ where: { id: providerId }, data: { available: !provider.available } });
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
  await declineBookingRequest(bookingId, providerId);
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
