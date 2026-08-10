import { prisma } from "@/lib/prisma";
import { BookingError } from "@/lib/services/booking";
import { grantXp } from "@/lib/services/xp";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { isRateLimited } from "@/lib/rate-limit";

const REVIEW_MAX_ATTEMPTS = 10;
const REVIEW_WINDOW_MS = 60 * 60 * 1000;

export interface SubmitReviewInput {
  bookingId: string;
  reviewerId: string;
  rating: number;
  comment?: string;
}

export async function submitReview(input: SubmitReviewInput) {
  if (input.rating < 1 || input.rating > 5) {
    throw new BookingError("Rating must be between 1 and 5.");
  }
  if (await isRateLimited(`submit-review:${input.reviewerId}`, REVIEW_MAX_ATTEMPTS, REVIEW_WINDOW_MS)) {
    throw new BookingError("Too many reviews submitted recently. Please try again later.");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { provider: true },
  });
  if (!booking) throw new BookingError("Booking not found.");
  if (booking.clientId !== input.reviewerId) {
    throw new BookingError("Only the client on this booking can leave a review.");
  }
  if (!["COMPLETED", "FINAL_PAID", "CLOSED"].includes(booking.status)) {
    throw new BookingError("You can only review a completed job.");
  }

  const existing = await prisma.review.findUnique({
    where: { bookingId_reviewerId: { bookingId: input.bookingId, reviewerId: input.reviewerId } },
  });
  if (existing) throw new BookingError("You already reviewed this booking.");

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        bookingId: input.bookingId,
        reviewerId: input.reviewerId,
        revieweeId: booking.provider.userId,
        rating: input.rating,
        comment: input.comment,
      },
    });

    const stats = await tx.review.aggregate({
      where: { revieweeId: booking.provider.userId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.providerProfile.update({
      where: { id: booking.providerId },
      data: {
        averageRating: stats._avg.rating ?? input.rating,
        reviewCount: stats._count.rating,
      },
    });

    return created;
  });

  const config = await getPlatformConfig();
  await grantXp({
    userId: input.reviewerId,
    amount: config.xpReview,
    reason: "REVIEW_SUBMITTED",
    dedupeKey: `review:${input.bookingId}:${input.reviewerId}`,
  });

  return review;
}
