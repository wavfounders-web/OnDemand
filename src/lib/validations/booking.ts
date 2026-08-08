import { z } from "zod";

const PARISH_VALUES = [
  "KINGSTON",
  "ST_ANDREW",
  "ST_CATHERINE",
  "CLARENDON",
  "MANCHESTER",
  "ST_ELIZABETH",
  "WESTMORELAND",
  "HANOVER",
  "ST_JAMES",
  "TRELAWNY",
  "ST_ANN",
  "ST_MARY",
  "PORTLAND",
  "ST_THOMAS",
] as const;

export const parishSchema = z.enum(PARISH_VALUES);

export const createBookingRequestSchema = z.object({
  providerId: z.string().min(1),
  categoryId: z.string().min(1),
  scheduledDate: z.coerce.date().min(new Date(), "Choose a date in the future."),
  description: z.string().trim().min(10, "Add a bit more detail (10+ characters).").max(1000),
  addressLine: z.string().trim().min(5, "Enter the job address."),
  parish: parishSchema,
});

const AVAILABILITY_VALUES = ["NOW", "WITHIN_HOUR", "TODAY", "TOMORROW", "SCHEDULE_LATER"] as const;
const BUDGET_TIER_VALUES = ["LOWEST", "RECOMMENDED", "PREMIUM", "CUSTOM"] as const;

export const createDispatchRequestSchema = z.object({
  categoryId: z.string().min(1, "Choose a service category."),
  description: z.string().trim().min(10, "Add a bit more detail (10+ characters).").max(1000),
  addressLine: z.string().trim().min(5, "Enter the job address."),
  parish: parishSchema,
  availability: z.enum(AVAILABILITY_VALUES),
  scheduledDate: z.coerce.date().optional(),
  budgetTier: z.enum(BUDGET_TIER_VALUES),
  customBudgetAmount: z.coerce.number().positive().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
});

export const submitReviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});

const DISPUTE_REASONS = [
  "JOB_NOT_COMPLETED",
  "CLIENT_REFUSED_PAYMENT",
  "NO_SHOW",
  "PROPERTY_DAMAGE",
  "PAYMENT_DISCREPANCY",
  "OTHER",
] as const;

export const raiseDisputeSchema = z.object({
  bookingId: z.string().min(1),
  reason: z.enum(DISPUTE_REASONS),
  description: z.string().trim().min(10, "Describe the issue (10+ characters).").max(1000),
});

export const cancelBookingSchema = z.object({
  bookingId: z.string().min(1),
  reason: z.string().trim().min(3).max(300),
});

export const chatMessageSchema = z.object({
  bookingId: z.string().min(1),
  content: z.string().trim().min(1).max(2000),
});
