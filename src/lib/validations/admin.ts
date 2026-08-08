import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
});

export const toggleCategorySchema = z.object({
  categoryId: z.string().min(1),
  active: z.coerce.boolean(),
});

export const verificationDecisionSchema = z.object({
  providerId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  notes: z.string().trim().max(500).optional(),
});

export const resolveDisputeSchema = z.object({
  disputeId: z.string().min(1),
  resolution: z.enum(["RESOLVED", "REJECTED"]),
  resolutionNotes: z.string().trim().min(5, "Add a resolution note.").max(1000),
  restoreBookingStatus: z.enum(["COMPLETED", "CLOSED", "CANCELLED"]),
});

const nonNegativeInt = z.coerce.number().int().min(0);

export const updatePlatformConfigSchema = z.object({
  xpAccountCreation: nonNegativeInt,
  xpFirstBooking: nonNegativeInt,
  xpCompletedBooking: nonNegativeInt,
  xpReview: nonNegativeInt,
  xpReferral: nonNegativeInt,
  xpReferralBooking: nonNegativeInt,
  referralDiscountType: z.enum(["PERCENTAGE", "FIXED"]),
  referralDiscountAmount: z.coerce.number().min(0),
  matchParishWeight: nonNegativeInt,
  matchRatingWeight: nonNegativeInt,
  matchCompletionWeight: nonNegativeInt,
  matchCancellationWeight: nonNegativeInt,
  matchWorkloadPenaltyPerBooking: nonNegativeInt,
  matchWorkloadCap: nonNegativeInt,
  matchBudgetWeight: nonNegativeInt,
  offerWindowSeconds: z.coerce.number().int().min(15).max(3600),
});
