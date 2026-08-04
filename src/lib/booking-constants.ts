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

export function computeDepositSplit(totalPrice: number): {
  depositAmount: number;
  finalAmount: number;
} {
  const depositAmount = Math.round(totalPrice * DEPOSIT_PERCENTAGE * 100) / 100;
  const finalAmount = Math.round((totalPrice - depositAmount) * 100) / 100;
  return { depositAmount, finalAmount };
}
