import { prisma } from "@/lib/prisma";
import type { PlatformConfig } from "@/generated/prisma/client";

export interface LevelThreshold {
  level: number;
  name: string;
  minXp: number;
}

/** Reads the singleton config row, creating it with schema defaults on first read. */
export async function getPlatformConfig(): Promise<PlatformConfig> {
  const existing = await prisma.platformConfig.findUnique({ where: { id: 1 } });
  if (existing) return existing;
  return prisma.platformConfig.create({ data: { id: 1 } });
}

export function getLevelThresholds(config: PlatformConfig): LevelThreshold[] {
  return (config.levelThresholds as unknown as LevelThreshold[]).slice().sort((a, b) => a.minXp - b.minXp);
}

/** The highest level whose minXp the given XP total has reached. */
export function computeLevelForXp(xp: number, thresholds: LevelThreshold[]): LevelThreshold {
  let current = thresholds[0];
  for (const threshold of thresholds) {
    if (xp >= threshold.minXp) current = threshold;
  }
  return current;
}

/** The next level up, or null if already at the top level. */
export function nextLevel(current: LevelThreshold, thresholds: LevelThreshold[]): LevelThreshold | null {
  return thresholds.find((threshold) => threshold.minXp > current.minXp) ?? null;
}
