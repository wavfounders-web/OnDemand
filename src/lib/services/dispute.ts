import { prisma } from "@/lib/prisma";
import { BookingError } from "@/lib/services/booking";
import type { DisputeReason } from "@/generated/prisma/enums";

export interface RaiseDisputeInput {
  bookingId: string;
  raisedById: string;
  reason: DisputeReason;
  description: string;
}

export async function raiseDispute(input: RaiseDisputeInput) {
  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId } });
  if (!booking) throw new BookingError("Booking not found.");
  if (booking.clientId !== input.raisedById) {
    throw new BookingError("You can only raise a dispute on your own booking.");
  }

  return prisma.$transaction(async (tx) => {
    const dispute = await tx.dispute.create({
      data: {
        bookingId: input.bookingId,
        raisedById: input.raisedById,
        reason: input.reason,
        description: input.description,
      },
    });
    await tx.booking.update({ where: { id: input.bookingId }, data: { status: "DISPUTED" } });
    return dispute;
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
    const updated = await tx.dispute.update({
      where: { id: input.disputeId },
      data: {
        status: input.resolution,
        resolutionNotes: input.resolutionNotes,
        resolvedById: input.resolvedById,
        resolvedAt: new Date(),
      },
    });
    await tx.booking.update({
      where: { id: dispute.bookingId },
      data: { status: input.restoreBookingStatus },
    });
    return updated;
  });
}
