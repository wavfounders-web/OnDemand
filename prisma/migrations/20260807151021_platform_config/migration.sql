-- CreateEnum
CREATE TYPE "ReferralDiscountType" AS ENUM ('PERCENTAGE', 'FIXED');

-- CreateTable
CREATE TABLE "PlatformConfig" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "xpAccountCreation" INTEGER NOT NULL DEFAULT 50,
    "xpFirstBooking" INTEGER NOT NULL DEFAULT 100,
    "xpCompletedBooking" INTEGER NOT NULL DEFAULT 50,
    "xpReview" INTEGER NOT NULL DEFAULT 25,
    "xpReferral" INTEGER NOT NULL DEFAULT 150,
    "xpReferralBooking" INTEGER NOT NULL DEFAULT 100,
    "levelThresholds" JSONB NOT NULL DEFAULT '[{"level":1,"name":"Newcomer","minXp":0},{"level":2,"name":"Regular","minXp":150},{"level":3,"name":"Trusted Customer","minXp":400},{"level":4,"name":"VIP","minXp":800},{"level":5,"name":"Elite","minXp":1500}]',
    "referralDiscountType" "ReferralDiscountType" NOT NULL DEFAULT 'PERCENTAGE',
    "referralDiscountAmount" DECIMAL(10,2) NOT NULL DEFAULT 10,
    "matchParishWeight" INTEGER NOT NULL DEFAULT 25,
    "matchRatingWeight" INTEGER NOT NULL DEFAULT 25,
    "matchCompletionWeight" INTEGER NOT NULL DEFAULT 20,
    "matchCancellationWeight" INTEGER NOT NULL DEFAULT 20,
    "matchWorkloadPenaltyPerBooking" INTEGER NOT NULL DEFAULT 4,
    "matchWorkloadCap" INTEGER NOT NULL DEFAULT 5,
    "matchBudgetWeight" INTEGER NOT NULL DEFAULT 15,
    "offerWindowSeconds" INTEGER NOT NULL DEFAULT 90,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformConfig_pkey" PRIMARY KEY ("id")
);

