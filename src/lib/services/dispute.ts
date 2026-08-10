import { prisma } from "@/lib/prisma";
import { BookingError } from "@/lib/services/booking";
import { isRateLimited } from "@/lib/rate-limit";
import type { DisputeReason, BookingStatus } from "@/generated/prisma/enums";

const DISPUTE_MAX_ATTEMPTS = 5;
const DISPUTE_WINDOW_MS = 60 * 60 * 1000;

export interface RaiseDisputeInput {
  bookingId: string;
  raisedById: string;
  reason: DisputeReason;
  description: string;
  photos?: string[];
}

const DISPUTABLE_STATUSES: BookingStatus[] = ["COMPLETED", "FINAL_PAID", "CLOSED"];

export async function raiseDispute(input: RaiseDisputeInput) {
  if (await isRateLimited(`raise-dispute:${input.raisedById}`, DISPUTE_MAX_ATTEMPTS, DISPUTE_WINDOW_MS)) {
    throw new BookingError("Too many disputes raised recently. Please try again later.");
  }

  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId } });
  if (!booking) throw new BookingError("Booking not found.");
  if (booking.clientId !== input.raisedById) {
    throw new BookingError("You can only raise a dispute on your own booking.");
  }

  return prisma.$transaction(async (tx) => {
    // Guarded write is the real arbiter: if the booking already moved on (e.g. an
    // admin just resolved a prior dispute, or someone else raised one concurrently),
    // this matches zero rows and the dispute is never created — no orphaned dispute
    // record on a booking that isn't actually in a disputable state.
    const guardResult = await tx.booking.updateMany({
      where: { id: input.bookingId, status: { in: DISPUTABLE_STATUSES } },
      data: { status: "DISPUTED" },
    });
    if (guardResult.count === 0) {
      throw new BookingError("This booking can no longer be disputed.");
    }

    return tx.dispute.create({
      data: {
        bookingId: input.bookingId,
        raisedById: input.raisedById,
        reason: input.reason,
        description: input.description,
        photos: input.photos ?? [],
      },
    });
  });
}

export interface ResolveDisputeInput {
  disputeId: string;
  resolvedById: string;
  resolution: "RESOLVED" | "REJECTED";
  resolutionNotes: string;
  restoreBookingStatus: "COMPLETED" | "CLOSED" | "CANCELLED";
}

export async function resolveDispute(input: ResolveDisputeInput) {
  const dispute = await prisma.dispute.findUnique({ where: { id: input.disputeId } });
  if (!dispute) throw new BookingError("Dispute not found.");

  return prisma.$transaction(async (tx) => {
    // Guarded: if another admin already resolved this dispute (or it's mid-resolution
    // concurrently), this matches zero rows instead of silently overwriting their
    // resolvedBy/resolutionNotes/resolvedAt with a last-write-wins race.
    const guardResult = await tx.dispute.updateMany({
      where: { id: input.disputeId, status: { in: ["OPEN", "UNDER_REVIEW"] } },
      data: {
        status: input.resolution,
        resolutionNotes: input.resolutionNotes,
        resolvedById: input.resolvedById,
        resolvedAt: new Date(),
      },
    });
    if (guardResult.count === 0) {
      throw new BookingError("This dispute was already resolved.");
    }

    await tx.booking.update({
      where: { id: dispute.bookingId },
      data: { status: input.restoreBookingStatus },
    });
    return tx.dispute.findUniqueOrThrow({ where: { id: input.disputeId } });
  });
}
