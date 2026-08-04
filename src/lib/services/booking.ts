import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { sendEmailNotification, sendSmsNotificationStub } from "@/lib/services/notifications";
import { computeDepositSplit, REQUEST_EXPIRY_HOURS, STRIKE_LIMIT } from "@/lib/booking-constants";
import { logger } from "@/lib/logger";
import type { Parish } from "@/generated/prisma/enums";

export class BookingError extends Error {}

export interface CreateBookingRequestInput {
  clientId: string;
  providerId: string;
  categoryId: string;
  scheduledDate: Date;
  description: string;
  addressLine: string;
  parish: Parish;
  photos: string[];
}

export async function createBookingRequest(input: CreateBookingRequestInput) {
  const service = await prisma.providerService.findUnique({
    where: { providerId_categoryId: { providerId: input.providerId, categoryId: input.categoryId } },
    include: { provider: true },
  });

  if (!service) {
    throw new BookingError("This provider does not offer that service category.");
  }
  if (service.provider.verificationStatus !== "APPROVED" || service.provider.suspended) {
    throw new BookingError("This provider is not currently accepting bookings.");
  }

  const { depositAmount, finalAmount } = computeDepositSplit(Number(service.price));
  const expiresAt = new Date(Date.now() + REQUEST_EXPIRY_HOURS * 60 * 60 * 1000);

  const booking = await prisma.booking.create({
    data: {
      clientId: input.clientId,
      providerId: input.providerId,
      categoryId: input.categoryId,
      scheduledDate: input.scheduledDate,
      description: input.description,
      addressLine: input.addressLine,
      parish: input.parish,
      photos: input.photos,
      depositAmount,
      finalAmount,
      expiresAt,
    },
    include: { provider: { include: { user: true } }, category: true },
  });

  await sendEmailNotification({
    userId: booking.provider.userId,
    email: booking.provider.user.email,
    type: "BOOKING_REQUESTED",
    subject: `New ${booking.category.name} request`,
    html: `<p>You have a new service request. Respond within 48 hours or it will auto-expire.</p>`,
    text: "You have a new service request. Respond within 48 hours or it will auto-expire.",
  });

  return booking;
}

/** Marks any still-pending request past its expiry window as EXPIRED. Called lazily on read paths. */
export async function expireStaleRequests(): Promise<number> {
  const result = await prisma.booking.updateMany({
    where: { status: "REQUESTED", expiresAt: { lt: new Date() } },
    data: { status: "EXPIRED" },
  });
  return result.count;
}

export async function acceptBookingRequest(bookingId: string, providerId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { client: true, category: true },
  });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }
  if (booking.status !== "REQUESTED") {
    throw new BookingError("This request can no longer be accepted.");
  }
  if (booking.expiresAt && booking.expiresAt < new Date()) {
    await prisma.booking.update({ where: { id: bookingId }, data: { status: "EXPIRED" } });
    throw new BookingError("This request has expired.");
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "ACCEPTED", acceptedAt: new Date(), expiresAt: null },
  });

  await sendEmailNotification({
    userId: booking.clientId,
    email: booking.client.email,
    type: "BOOKING_ACCEPTED",
    subject: `Your ${booking.category.name} request was accepted`,
    html: `<p>Pay your 20% deposit to confirm the booking.</p>`,
    text: "Pay your 20% deposit to confirm the booking.",
  });

  return updated;
}

export async function declineBookingRequest(bookingId: string, providerId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { client: true, category: true } });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }
  if (booking.status !== "REQUESTED") {
    throw new BookingError("This request can no longer be declined.");
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED", cancelledBy: "PROVIDER", cancelledAt: new Date(), cancelReason: "Declined by provider" },
  });

  await sendEmailNotification({
    userId: booking.clientId,
    email: booking.client.email,
    type: "BOOKING_DECLINED",
    subject: `Your ${booking.category.name} request was declined`,
    html: `<p>The provider is unable to take this job. Browse other providers to try again.</p>`,
    text: "The provider is unable to take this job. Browse other providers to try again.",
  });

  return updated;
}

export async function markDepositPaidAndConfirm(bookingId: string, transactionRef: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { provider: { include: { user: true } }, category: true } });
  if (!booking) throw new BookingError("Booking not found.");

  const updated = await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: { bookingId, amount: booking.depositAmount, type: "DEPOSIT", status: "SUCCEEDED", transactionRef },
    });
    return tx.booking.update({
      where: { id: bookingId },
      data: { status: "CONFIRMED", depositPaid: true },
    });
  });

  await sendEmailNotification({
    userId: booking.provider.userId,
    email: booking.provider.user.email,
    type: "DEPOSIT_PAID",
    subject: `Deposit received for ${booking.category.name} job`,
    html: `<p>The client's deposit has been received. The booking is confirmed.</p>`,
    text: "The client's deposit has been received. The booking is confirmed.",
  });

  return updated;
}

export async function markFinalPaidAndClose(bookingId: string, transactionRef: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { provider: { include: { user: true } }, category: true } });
  if (!booking) throw new BookingError("Booking not found.");

  const updated = await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: { bookingId, amount: booking.finalAmount, type: "FINAL", status: "SUCCEEDED", transactionRef },
    });
    return tx.booking.update({
      where: { id: bookingId },
      data: { status: "CLOSED", finalPaid: true, closedAt: new Date() },
    });
  });

  await sendEmailNotification({
    userId: booking.provider.userId,
    email: booking.provider.user.email,
    type: "FINAL_PAID",
    subject: `Final payment received — ${booking.category.name} job closed`,
    html: `<p>Final payment has been received. This job is now closed.</p>`,
    text: "Final payment has been received. This job is now closed.",
  });

  return updated;
}

const PROVIDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  CONFIRMED: ["ON_THE_WAY"],
  ON_THE_WAY: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
};

export async function updateJobStatus(bookingId: string, providerId: string, nextStatus: "ON_THE_WAY" | "IN_PROGRESS" | "COMPLETED") {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { client: true, category: true } });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }

  const allowedNext = PROVIDER_STATUS_TRANSITIONS[booking.status] ?? [];
  if (!allowedNext.includes(nextStatus)) {
    throw new BookingError(`Cannot move a ${booking.status} job to ${nextStatus}.`);
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: nextStatus,
      completedAt: nextStatus === "COMPLETED" ? new Date() : undefined,
    },
  });

  await sendSmsNotificationStub({
    userId: booking.clientId,
    type: `JOB_${nextStatus}`,
    body: `Your ${booking.category.name} job status: ${nextStatus.replace("_", " ")}`,
  });

  return updated;
}

async function refundDeposit(bookingId: string): Promise<void> {
  const deposit = await prisma.payment.findFirst({
    where: { bookingId, type: "DEPOSIT", status: "SUCCEEDED" },
  });
  if (!deposit?.transactionRef) return;

  try {
    await stripe.refunds.create({ payment_intent: deposit.transactionRef });
  } catch (error: unknown) {
    logger.error(`Stripe refund failed for booking ${bookingId}`, error);
  }

  await prisma.payment.create({
    data: { bookingId, amount: deposit.amount, type: "REFUND", status: "SUCCEEDED", transactionRef: deposit.transactionRef },
  });
}

export async function cancelBookingByClient(bookingId: string, clientId: string, reason: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.clientId !== clientId) {
    throw new BookingError("Booking not found.");
  }
  if (["COMPLETED", "CLOSED", "CANCELLED", "EXPIRED"].includes(booking.status)) {
    throw new BookingError("This booking can no longer be cancelled.");
  }

  if (booking.depositPaid) {
    await refundDeposit(bookingId);
  }

  return prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED", cancelledBy: "CLIENT", cancelledAt: new Date(), cancelReason: reason },
  });
}

export async function cancelBookingByProvider(bookingId: string, providerId: string, reason: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }
  if (["COMPLETED", "CLOSED", "CANCELLED", "EXPIRED"].includes(booking.status)) {
    throw new BookingError("This booking can no longer be cancelled.");
  }

  if (booking.depositPaid) {
    await refundDeposit(bookingId);
  }

  return prisma.$transaction(async (tx) => {
    const updatedBooking = await tx.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED", cancelledBy: "PROVIDER", cancelledAt: new Date(), cancelReason: reason },
    });

    const provider = await tx.providerProfile.update({
      where: { id: providerId },
      data: { strikeCount: { increment: 1 } },
    });

    if (provider.strikeCount >= STRIKE_LIMIT && !provider.suspended) {
      await tx.providerProfile.update({ where: { id: providerId }, data: { suspended: true } });
    }

    return updatedBooking;
  });
}
