import { prisma } from "@/lib/prisma";
import { BookingError } from "@/lib/services/booking";
import { rankProviders, type BudgetTier } from "@/lib/services/matching";
import { computeDepositSplit } from "@/lib/booking-constants";
import { sendEmailNotification } from "@/lib/services/notifications";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { getReferralDiscountForNewBooking } from "@/lib/services/referral";
import { isRateLimited } from "@/lib/rate-limit";
import type { Parish } from "@/generated/prisma/enums";

const BOOKING_REQUEST_MAX_ATTEMPTS = 10;
const BOOKING_REQUEST_WINDOW_MS = 60 * 60 * 1000;

/**
 * How long a provider has to accept/decline before the offer auto-cascades to
 * the next-ranked candidate (config-driven, admin-editable). This is a web app
 * checked lazily on page loads (see expireStaleDispatches), not a push-notified
 * native app — the default 90s gives a realistic chance to see and act on the
 * offer; the ~15s a native Uber-style app uses assumes an instant push
 * notification we don't have.
 */
async function getOfferWindowMs(): Promise<number> {
  const config = await getPlatformConfig();
  return config.offerWindowSeconds * 1000;
}

export interface CreateDispatchedBookingInput {
  clientId: string;
  categoryId: string;
  scheduledDate: Date;
  description: string;
  addressLine: string;
  parish: Parish;
  latitude?: number;
  longitude?: number;
  photos: string[];
  budgetTier: BudgetTier;
  customBudgetAmount?: number;
}

export async function createDispatchedBooking(input: CreateDispatchedBookingInput) {
  if (await isRateLimited(`create-booking:${input.clientId}`, BOOKING_REQUEST_MAX_ATTEMPTS, BOOKING_REQUEST_WINDOW_MS)) {
    throw new BookingError("Too many requests submitted recently. Please try again later.");
  }

  const ranked = await rankProviders(input.categoryId, input.parish, input.budgetTier, [], input.customBudgetAmount);
  if (ranked.length === 0) {
    throw new BookingError("No providers are available for this service right now. Try again shortly.");
  }

  const topProviderId = ranked[0].providerId;
  const service = await prisma.providerService.findUniqueOrThrow({
    where: { providerId_categoryId: { providerId: topProviderId, categoryId: input.categoryId } },
  });

  const referralDiscount = await getReferralDiscountForNewBooking(input.clientId);
  const { depositAmount, finalAmount } = computeDepositSplit(Number(service.price), referralDiscount ?? undefined);
  const offerWindowMs = await getOfferWindowMs();
  const expiresAt = new Date(Date.now() + offerWindowMs);

  const booking = await prisma.$transaction(async (tx) => {
    const created = await tx.booking.create({
      data: {
        clientId: input.clientId,
        providerId: topProviderId,
        categoryId: input.categoryId,
        scheduledDate: input.scheduledDate,
        description: input.description,
        addressLine: input.addressLine,
        parish: input.parish,
        latitude: input.latitude,
        longitude: input.longitude,
        photos: input.photos,
        depositAmount,
        finalAmount,
        budgetTier: input.budgetTier,
        customBudgetAmount: input.customBudgetAmount,
        expiresAt,
      },
      include: { provider: { include: { user: true } }, category: true },
    });

    await tx.dispatchAttempt.create({
      data: { bookingId: created.id, providerId: topProviderId, score: ranked[0].score, expiresAt },
    });

    return created;
  });

  await sendEmailNotification({
    userId: booking.provider.userId,
    email: booking.provider.user.email,
    type: "BOOKING_REQUESTED",
    subject: `New ${booking.category.name} request`,
    html: `<p>You have a new service request. Respond within ${offerWindowMs / 1000} seconds or it moves to another provider.</p>`,
    text: `You have a new service request. Respond within ${offerWindowMs / 1000} seconds or it moves to another provider.`,
  });

  return booking;
}

async function advanceToNextProvider(bookingId: string): Promise<void> {
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId }, include: { client: true, category: true } });

  const previousAttempts = await prisma.dispatchAttempt.findMany({ where: { bookingId }, select: { providerId: true } });
  const excludeProviderIds = previousAttempts.map((attempt) => attempt.providerId);

  const ranked = await rankProviders(
    booking.categoryId,
    booking.parish,
    booking.budgetTier,
    excludeProviderIds,
    booking.customBudgetAmount ? Number(booking.customBudgetAmount) : undefined
  );

  if (ranked.length === 0) {
    // Guarded: only cancel if this booking is still REQUESTED — if it was just
    // accepted (or resolved another way) concurrently with this exhaustion check,
    // that outcome wins and this no-op leaves it alone.
    const cancelResult = await prisma.booking.updateMany({
      where: { id: bookingId, status: "REQUESTED" },
      data: {
        status: "CANCELLED",
        cancelledBy: "ADMIN",
        cancelledAt: new Date(),
        cancelReason: "No providers available",
        expiresAt: null,
      },
    });
    if (cancelResult.count === 0) return;

    await sendEmailNotification({
      userId: booking.clientId,
      email: booking.client.email,
      type: "BOOKING_NO_MATCH",
      subject: `No providers available for your ${booking.category.name} request`,
      html: `<p>We couldn't find an available provider for this request. Please try again shortly.</p>`,
      text: "We couldn't find an available provider for this request. Please try again shortly.",
    });
    return;
  }

  const nextProviderId = ranked[0].providerId;
  const offerWindowMs = await getOfferWindowMs();
  const expiresAt = new Date(Date.now() + offerWindowMs);

  // Same guard: reassigning providerId must only happen while the booking is
  // still REQUESTED, otherwise a stale decline/expiry sweep could silently
  // steal a booking that was just accepted by its current provider.
  const nextProvider = await prisma.$transaction(async (tx) => {
    const reassignResult = await tx.booking.updateMany({
      where: { id: bookingId, status: "REQUESTED" },
      data: { providerId: nextProviderId, expiresAt },
    });
    if (reassignResult.count === 0) return null;

    await tx.dispatchAttempt.create({
      data: { bookingId, providerId: nextProviderId, score: ranked[0].score, expiresAt },
    });
    return tx.providerProfile.findUniqueOrThrow({ where: { id: nextProviderId }, include: { user: true } });
  });

  if (!nextProvider) return;

  await sendEmailNotification({
    userId: nextProvider.userId,
    email: nextProvider.user.email,
    type: "BOOKING_REQUESTED",
    subject: `New ${booking.category.name} request`,
    html: `<p>You have a new service request. Respond within ${offerWindowMs / 1000} seconds or it moves to another provider.</p>`,
    text: `You have a new service request. Respond within ${offerWindowMs / 1000} seconds or it moves to another provider.`,
  });
}

export async function declineAndCascade(bookingId: string, providerId: string): Promise<void> {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.providerId !== providerId) {
    throw new BookingError("Booking not found.");
  }
  if (booking.status !== "REQUESTED") {
    throw new BookingError("This request can no longer be declined.");
  }

  await prisma.dispatchAttempt.updateMany({
    where: { bookingId, providerId, status: "PENDING" },
    data: { status: "DECLINED", respondedAt: new Date() },
  });

  await advanceToNextProvider(bookingId);
}

/** Lazy-expiry, same pattern as expireStaleRequests: cascades any offer whose window has passed. */
export async function expireStaleDispatches(): Promise<number> {
  const stale = await prisma.booking.findMany({
    where: { status: "REQUESTED", expiresAt: { lt: new Date() } },
    select: { id: true, providerId: true },
  });

  for (const booking of stale) {
    await prisma.dispatchAttempt.updateMany({
      where: { bookingId: booking.id, providerId: booking.providerId, status: "PENDING" },
      data: { status: "EXPIRED", respondedAt: new Date() },
    });
    await advanceToNextProvider(booking.id);
  }

  return stale.length;
}
