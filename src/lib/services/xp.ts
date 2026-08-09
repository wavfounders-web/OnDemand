import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isUniqueConstraintViolation } from "@/lib/prisma-errors";
import { getPlatformConfig, getLevelThresholds, computeLevelForXp, nextLevel } from "@/lib/services/platform-config";

export interface GrantXpParams {
  userId: string;
  amount: number;
  reason: string;
  /** Deterministic per-event key (e.g. "booking-completed:{bookingId}") — grants
   *  with a dedupeKey that's already been recorded are silently skipped. */
  dedupeKey: string;
}

/** Server-controlled XP grant — never callable from the client, always idempotent per dedupeKey. */
export async function grantXp(params: GrantXpParams): Promise<void> {
  if (params.amount <= 0) return;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.xpTransaction.create({
        data: { userId: params.userId, amount: params.amount, reason: params.reason, dedupeKey: params.dedupeKey },
      });
      await tx.user.update({ where: { id: params.userId }, data: { xp: { increment: params.amount } } });
    });
  } catch (error: unknown) {
    if (isUniqueConstraintViolation(error)) return; // already granted — idempotent no-op
    logger.error(`Failed to grant XP (${params.reason}) to user ${params.userId}`, error);
  }
}

export interface XpProfile {
  xp: number;
  level: { level: number; name: string; minXp: number };
  next: { level: number; name: string; minXp: number } | null;
  progressToNext: number; // 0–1
}

export async function getXpProfile(userId: string): Promise<XpProfile> {
  const [user, config] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { xp: true } }),
    getPlatformConfig(),
  ]);

  const thresholds = getLevelThresholds(config);
  const level = computeLevelForXp(user.xp, thresholds);
  const next = nextLevel(level, thresholds);
  const progressToNext = next ? Math.min(1, (user.xp - level.minXp) / (next.minXp - level.minXp)) : 1;

  return { xp: user.xp, level, next, progressToNext };
}
