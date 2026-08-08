import type { BookingStatus } from "@/generated/prisma/enums";

/**
 * The full set of legal booking status transitions this app actually performs.
 * DEPOSIT_PAID and FINAL_PAID exist in the schema enum but are tracked via the
 * separate `depositPaid`/`finalPaid` booleans instead of as transient statuses
 * (ACCEPTED jumps straight to CONFIRMED, COMPLETED straight to CLOSED) — they
 * have no transitions defined here because nothing transitions to/from them today.
 */
export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  REQUESTED: ["ACCEPTED", "EXPIRED", "CANCELLED"],
  ACCEPTED: ["CONFIRMED", "CANCELLED"],
  DEPOSIT_PAID: [],
  CONFIRMED: ["ON_THE_WAY", "CANCELLED"],
  ON_THE_WAY: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: ["CLOSED", "DISPUTED"],
  FINAL_PAID: [],
  CLOSED: ["DISPUTED"],
  CANCELLED: [],
  EXPIRED: [],
  DISPUTED: ["COMPLETED", "CLOSED", "CANCELLED"],
};

/** Every status that can legally transition into `target`, for use in a guarded `updateMany` WHERE clause. */
export function statusesThatCanReach(target: BookingStatus): BookingStatus[] {
  return (Object.keys(ALLOWED_TRANSITIONS) as BookingStatus[]).filter((from) =>
    ALLOWED_TRANSITIONS[from].includes(target)
  );
}

export function isValidTransition(from: BookingStatus, to: BookingStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}
