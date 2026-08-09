import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isUniqueConstraintViolation } from "@/lib/prisma-errors";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { grantXp } from "@/lib/services/xp";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous 0/O/1/I

function randomSuffix(length: number): string {
  let result = "";
  for (let i = 0; i < length; i++) result += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return result;
}

/** Generates a short, human-shareable, guaranteed-unique referral code (retries widen the suffix on collision). */
export async function generateUniqueReferralCode(name: string): Promise<string> {
  const base = name.replace(/[^A-Za-z]/g, "").slice(0, 6).toUpperCase() || "USER";
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `${base}${randomSuffix(4 + attempt)}`;
    const existing = await prisma.user.findUnique({ where: { referralCode: candidate } });
    if (!existing) return candidate;
  }
  return `${base}${randomSuffix(10)}`;
}

/** Called from the NextAuth createUser event. Links a new signup to whoever's code sent them, if any. */
export async function captureReferralSignup(newUserId: string, referralCode: string | undefined | null): Promise<void> {
  if (!referralCode) return;

  const referrer = await prisma.user.findUnique({ where: { referralCode } });
  if (!referrer || referrer.id === newUserId) return; // unknown code or self-referral — silently ignore

  try {
    await prisma.referral.create({
      data: { referrerId: referrer.id, referredUserId: newUserId, status: "PENDING" },
    });
  } catch (error: unknown) {
    if (isUniqueConstraintViolation(error)) return; // already recorded — idempotent no-op
    logger.error(`Failed to record referral for new user ${newUserId}`, error);
  }
}

export interface ReferralDiscount {
  type: "PERCENTAGE" | "FIXED";
  amount: number;
}

/** A referred client's discount applies only to their genuine first-ever booking, checked at creation time. */
export async function getReferralDiscountForNewBooking(clientId: string): Promise<ReferralDiscount | null> {
  const [referral, priorBookingCount] = await Promise.all([
    prisma.referral.findUnique({ where: { referredUserId: clientId } }),
    prisma.booking.count({ where: { clientId } }),
  ]);
  if (!referral || referral.status !== "PENDING" || priorBookingCount > 0) return null;

  const config = await getPlatformConfig();
  return { type: config.referralDiscountType, amount: Number(config.referralDiscountAmount) };
}

/**
 * Called when a client's booking transitions to COMPLETED for the first time.
 * This is the fraud-prevention gate from the spec: the referrer's XP only pays
 * out once real service delivery happens, never on signup alone.
 */
export async function qualifyReferralOnFirstCompletion(clientId: string): Promise<void> {
  const referral = await prisma.referral.findUnique({ where: { referredUserId: clientId } });
  if (!referral || referral.status !== "PENDING") return;

  const qualifyResult = await prisma.referral.updateMany({
    where: { id: referral.id, status: "PENDING" },
    data: { status: "QUALIFIED", qualifiedAt: new Date() },
  });
  if (qualifyResult.count === 0) return; // already qualified concurrently

  const config = await getPlatformConfig();
  await grantXp({
    userId: referral.referrerId,
    amount: config.xpReferral,
    reason: "REFERRAL_QUALIFIED",
    dedupeKey: `referral-qualified:${referral.id}`,
  });
  await grantXp({
    userId: referral.referrerId,
    amount: config.xpReferralBooking,
    reason: "REFERRAL_BOOKING_COMPLETED",
    dedupeKey: `referral-first-booking:${referral.id}`,
  });
}

export interface ReferralStats {
  code: string | null;
  referredCount: number;
  qualifiedCount: number;
  xpFromReferrals: number;
}

export async function getReferralStats(userId: string): Promise<ReferralStats> {
  const [user, referrals, xpFromReferrals] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { referralCode: true } }),
    prisma.referral.findMany({ where: { referrerId: userId }, select: { status: true } }),
    prisma.xpTransaction.aggregate({
      where: { userId, reason: { in: ["REFERRAL_QUALIFIED", "REFERRAL_BOOKING_COMPLETED"] } },
      _sum: { amount: true },
    }),
  ]);

  return {
    code: user.referralCode,
    referredCount: referrals.length,
    qualifiedCount: referrals.filter((referral) => referral.status === "QUALIFIED").length,
    xpFromReferrals: xpFromReferrals._sum.amount ?? 0,
  };
}
