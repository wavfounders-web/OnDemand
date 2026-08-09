import { prisma } from "@/lib/prisma";
import { getPlatformConfig } from "@/lib/services/platform-config";
import type { Parish, BookingStatus } from "@/generated/prisma/enums";

export type BudgetTier = "LOWEST" | "RECOMMENDED" | "PREMIUM" | "CUSTOM";

export interface RankedProvider {
  providerId: string;
  score: number;
}

const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ["ACCEPTED", "DEPOSIT_PAID", "CONFIRMED", "ON_THE_WAY", "IN_PROGRESS"];
const COMPLETED_BOOKING_STATUSES: BookingStatus[] = ["COMPLETED", "FINAL_PAID", "CLOSED"];

/**
 * Scores every eligible provider for a category/parish using only real data we
 * already have — no fabricated distance/ETA. Highest score first.
 */
export async function rankProviders(
  categoryId: string,
  parish: Parish,
  budgetTier: BudgetTier,
  excludeProviderIds: string[] = [],
  customBudgetAmount?: number
): Promise<RankedProvider[]> {
  const [services, config] = await Promise.all([
    prisma.providerService.findMany({
      where: {
        categoryId,
        providerId: { notIn: excludeProviderIds },
        provider: { verificationStatus: "APPROVED", suspended: false, available: true },
      },
      include: { provider: { include: { user: true, bookings: true } } },
    }),
    getPlatformConfig(),
  ]);

  if (services.length === 0) return [];

  const prices = services.map((service) => Number(service.price));
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  const scored = services.map((service) => {
    const provider = service.provider;
    const bookings = provider.bookings;
    const totalBookings = bookings.length;
    const completedCount = bookings.filter((booking) => COMPLETED_BOOKING_STATUSES.includes(booking.status)).length;
    const providerCancelledCount = bookings.filter((booking) => booking.cancelledBy === "PROVIDER").length;
    const activeCount = bookings.filter((booking) => ACTIVE_BOOKING_STATUSES.includes(booking.status)).length;

    // Neutral 0.5 completion rate for providers with no history yet, rather than
    // penalizing brand-new providers as if they'd failed every job.
    const completionRate = totalBookings > 0 ? completedCount / totalBookings : 0.5;
    const cancellationRate = totalBookings > 0 ? providerCancelledCount / totalBookings : 0;

    let score = 0;
    score += provider.user.parish === parish ? config.matchParishWeight : 0;
    score += (provider.averageRating / 5) * config.matchRatingWeight;
    score += completionRate * config.matchCompletionWeight;
    score -= cancellationRate * config.matchCancellationWeight;
    score -= Math.min(activeCount, config.matchWorkloadCap) * config.matchWorkloadPenaltyPerBooking;

    const price = Number(service.price);
    const priceFraction = (price - minPrice) / priceRange;
    const budgetWeight = config.matchBudgetWeight;
    if (budgetTier === "LOWEST") {
      score += (1 - priceFraction) * budgetWeight;
    } else if (budgetTier === "PREMIUM") {
      score += priceFraction * budgetWeight;
    } else if (budgetTier === "RECOMMENDED") {
      score += (1 - Math.abs(priceFraction - 0.5) * 2) * budgetWeight;
    } else if (budgetTier === "CUSTOM" && customBudgetAmount) {
      const diff = Math.abs(price - customBudgetAmount) / customBudgetAmount;
      score += Math.max(0, 1 - diff) * budgetWeight;
    }

    return { providerId: provider.id, score };
  });

  return scored.sort((a, b) => b.score - a.score);
}
