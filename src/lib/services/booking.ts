import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { sendEmailNotification, sendSmsNotificationStub } from "@/lib/services/notifications";
import { computeDepositSplit, REQUEST_EXPIRY_HOURS, STRIKE_LIMIT } from "@/lib/booking-constants";
import { logger } from "@/lib/logger";
import { statusesThatCanReach } from "@/lib/services/booking-transitions";
import { grantXp } from "@/lib/services/xp";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { qualifyReferralOnFirstCompletion } from "@/lib/services/referral";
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
  if (booking.expiresAt && booking.expiresAt < new Date()) {
    await prisma.booking.updateMany({ where: { id: bookingId, status: "REQUESTED" }, data: { status: "EXPIRED" } });
    throw new BookingError("This request has expired.");
  }

  // The updateMany's WHERE guard is the actual arbiter of "who wins" when two
  // acceptances race — a matched count of 0 means someone else (another accept,
  // a decline-cascade, or the lazy expiry sweep) already moved this booking on.
  const updated = await prisma.$transaction(async (tx) => {
    const acceptResult = await tx.booking.updateMany({
      where: { id: bookingId, status: { in: statusesThatCanReach("ACCEPTED") } },
      data: { status: "ACCEPTED", acceptedAt: new Date(), expiresAt: null },
    });
    if (acceptResult.count === 0) {
      throw new BookingError("This request can no longer be accepted.");
    }
    await tx.dispatchAttempt.updateMany({
      where: { bookingId, providerId, status: "PENDING" },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    });
    return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
  });

  await sendEmailNotification({
    userId: booking.clientId,
    email: booking.client.email,
    type: "BOOKING_ACCEPTED",
    subject: `Your ${booking.category.name} request was accepted`,
    html: `<p>Pay your 20% deposit to confirm the booking.</p>`,
    text: "Pay your 20% deposit to confirm the booking.",
    eventKey: `booking-accepted:${bookingId}`,
  });

  return updated;
}

export async function markDepositPaidAndConfirm(bookingId: string, transactionRef: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { provider: { include: { user: true } }, category: true } });
  if (!booking) throw new BookingError("Booking not found.");

  const updated = await prisma.$transaction(async (tx) => {
    const confirmResult = await tx.booking.updateMany({
      where: { id: bookingId, status: { in: statusesThatCanReach("CONFIRMED") } },
      data: { status: "CONFIRMED", depositPaid: true },
    });
    if (confirmResult.count === 0) {
      throw new BookingError("This booking is no longer awaiting a deposit.");
    }
    await tx.payment.create({
      data: { bookingId, amount: booking.depositAmount, type: "DEPOSIT", status: "SUCCEEDED", transactionRef },
    });
    return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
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
    const closeResult = await tx.booking.updateMany({
      where: { id: bookingId, status: { in: statusesThatCanReach("CLOSED") } },
      data: { status: "CLOSED", finalPaid: true, closedAt: new Date() },
    });
    if (closeResult.count === 0) {
      throw new BookingError("This booking is no longer awaiting a final payment.");
    }
    await tx.payment.create({
      data: { bookingId, amount: booking.finalAmount, type: "FINAL", status: "SUCCEEDED", transactionRef },
    });
    return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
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

export async function updateJobStatus(
  bookingId: string,
  providerId: string,
  nextStatus: "ON_THE_WAY" | "IN_PROGRESS" | "COMPLETED",
  afterPhotos?: string[]
) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { client: true, category: true } });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }

  const jobStatusResult = await prisma.booking.updateMany({
    where: { id: bookingId, status: { in: statusesThatCanReach(nextStatus) } },
    data: {
      status: nextStatus,
      completedAt: nextStatus === "COMPLETED" ? new Date() : undefined,
      afterPhotos: afterPhotos && afterPhotos.length > 0 ? afterPhotos : undefined,
    },
  });
  if (jobStatusResult.count === 0) {
    throw new BookingError(`Cannot move a ${booking.status} job to ${nextStatus}.`);
  }
  const updated = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });

  if (nextStatus === "COMPLETED") {
    const config = await getPlatformConfig();
    const completedCount = await prisma.booking.count({
      where: { clientId: booking.clientId, status: { in: ["COMPLETED", "FINAL_PAID", "CLOSED"] } },
    });
    const isFirstCompletedBooking = completedCount <= 1;
    await grantXp({
      userId: booking.clientId,
      amount: isFirstCompletedBooking ? config.xpFirstBooking : config.xpCompletedBooking,
      reason: isFirstCompletedBooking ? "FIRST_BOOKING_COMPLETED" : "BOOKING_COMPLETED",
      dedupeKey: `booking-completed:${bookingId}`,
    });
    if (isFirstCompletedBooking) {
      await qualifyReferralOnFirstCompletion(booking.clientId);
    }
  }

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

  const cancelResult = await prisma.booking.updateMany({
    where: { id: bookingId, status: { in: statusesThatCanReach("CANCELLED") } },
    data: { status: "CANCELLED", cancelledBy: "CLIENT", cancelledAt: new Date(), cancelReason: reason },
  });
  if (cancelResult.count === 0) {
    throw new BookingError("This booking can no longer be cancelled.");
  }

  // Refund only after the cancellation write itself has won — avoids refunding
  // a deposit for a booking that actually progressed (e.g. to COMPLETED)
  // concurrently and lost this race.
  if (booking.depositPaid) {
    await refundDeposit(bookingId);
  }

  return prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
}

export async function cancelBookingByProvider(bookingId: string, providerId: string, reason: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }

  const updatedBooking = await prisma.$transaction(async (tx) => {
    const cancelResult = await tx.booking.updateMany({
      where: { id: bookingId, status: { in: statusesThatCanReach("CANCELLED") } },
      data: { status: "CANCELLED", cancelledBy: "PROVIDER", cancelledAt: new Date(), cancelReason: reason },
    });
    if (cancelResult.count === 0) {
      throw new BookingError("This booking can no longer be cancelled.");
    }

    const provider = await tx.providerProfile.update({
      where: { id: providerId },
      data: { strikeCount: { increment: 1 } },
    });

    if (provider.strikeCount >= STRIKE_LIMIT && !provider.suspended) {
      await tx.providerProfile.update({ where: { id: providerId }, data: { suspended: true } });
    }

    return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
  });

  // Refund only after the cancellation write itself has won (see cancelBookingByClient).
  if (booking.depositPaid) {
    await refundDeposit(bookingId);
  }

  return updatedBooking;
}
