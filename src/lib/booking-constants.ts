import type { BookingStatus } from "@/generated/prisma/enums";

export const REQUEST_EXPIRY_HOURS = 48;
export const DEPOSIT_PERCENTAGE = 0.2;
export const STRIKE_LIMIT = 3;

/** Visual order for the booking lifecycle stepper. Terminal/exception statuses are handled separately. */
export const BOOKING_STEPPER_STATUSES: BookingStatus[] = [
  "REQUESTED",
  "ACCEPTED",
  "CONFIRMED",
  "ON_THE_WAY",
  "IN_PROGRESS",
  "COMPLETED",
  "CLOSED",
];

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  DEPOSIT_PAID: "Deposit Paid",
  CONFIRMED: "Confirmed",
  ON_THE_WAY: "On the Way",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  FINAL_PAID: "Final Payment Received",
  CLOSED: "Closed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  DISPUTED: "Disputed",
};

const COMPLETED_STATUSES = new Set<BookingStatus>(["COMPLETED", "FINAL_PAID", "CLOSED"]);
const PROBLEM_STATUSES = new Set<BookingStatus>(["CANCELLED", "EXPIRED", "DISPUTED"]);

/** Semantic badge color for a booking status: green once paid out, red once cancelled/disputed, blue while active. */
export function bookingStatusColor(status: BookingStatus): string {
  if (COMPLETED_STATUSES.has(status)) return "bg-brand-green-100 text-brand-green-600";
  if (PROBLEM_STATUSES.has(status)) return "bg-red-100 text-red-600";
  return "bg-brand-blue-100 text-brand-blue-700";
}

export interface PriceDiscount {
  type: "PERCENTAGE" | "FIXED";
  amount: number;
}

export function computeDepositSplit(
  totalPrice: number,
  discount?: PriceDiscount
): {
  depositAmount: number;
  finalAmount: number;
  discountApplied: number;
} {
  let discountApplied = 0;
  if (discount) {
    const rawDiscount = discount.type === "PERCENTAGE" ? totalPrice * (discount.amount / 100) : discount.amount;
    discountApplied = Math.round(Math.min(Math.max(rawDiscount, 0), totalPrice) * 100) / 100;
  }

  const discountedPrice = totalPrice - discountApplied;
  const depositAmount = Math.round(discountedPrice * DEPOSIT_PERCENTAGE * 100) / 100;
  const finalAmount = Math.round((discountedPrice - depositAmount) * 100) / 100;
  return { depositAmount, finalAmount, discountApplied };
}
