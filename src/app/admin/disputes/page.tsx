import Image from "next/image";
import { prisma } from "@/lib/prisma";
import type { DisputeReason } from "@/generated/prisma/enums";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar } from "@/components/shared/avatar";
import { Expandable } from "@/components/shared/expandable";
import { BookingStepper } from "@/components/shared/booking-stepper";
import { MessageTranscript } from "@/components/admin/message-transcript";
import { ResolveDisputeForm } from "./resolve-dispute-form";

const SERIOUS_REASONS = new Set<DisputeReason>(["PROPERTY_DAMAGE", "CLIENT_REFUSED_PAYMENT"]);

function reasonBadgeColor(reason: DisputeReason): string {
  if (reason === "OTHER") return "bg-panel-subtle text-ink-soft";
  if (SERIOUS_REASONS.has(reason)) return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
}

export default async function AdminDisputesPage() {
  const disputes = await prisma.dispute.findMany({
    where: { status: { in: ["OPEN", "UNDER_REVIEW"] } },
    include: {
      booking: {
        include: {
          category: true,
          client: true,
          provider: { include: { user: true } },
          messages: { include: { sender: true }, orderBy: { createdAt: "asc" } },
        },
      },
      raisedBy: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const providerIds = [...new Set(disputes.map((dispute) => dispute.booking.providerId))];
  const providerDisputes =
    providerIds.length > 0
      ? await prisma.dispute.findMany({
          where: { booking: { providerId: { in: providerIds } } },
          select: { booking: { select: { providerId: true } } },
        })
      : [];
  const disputeCountByProvider = new Map<string, number>();
  for (const { booking } of providerDisputes) {
    disputeCountByProvider.set(booking.providerId, (disputeCountByProvider.get(booking.providerId) ?? 0) + 1);
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        pretitle="Operations"
        title="Disputes"
        description={disputes.length === 0 ? "Nothing needs review" : `${disputes.length} dispute${disputes.length === 1 ? "" : "s"} need review`}
      />

      {disputes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          No open disputes.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {disputes.map((dispute) => {
            const priorDisputes = (disputeCountByProvider.get(dispute.booking.providerId) ?? 1) - 1;
            const strikeCount = dispute.booking.provider.strikeCount;

            return (
              <div key={dispute.id} className="rounded-xl border border-red-200 bg-panel p-5">
                <Expandable
                  summary={
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex -space-x-2">
                          <Avatar
                            src={dispute.booking.client.photoUrl}
                            name={dispute.booking.client.name}
                            size={28}
                            className="ring-2 ring-white"
                          />
                          <Avatar
                            src={dispute.booking.provider.user.photoUrl}
                            name={dispute.booking.provider.user.name}
                            size={28}
                            className="ring-2 ring-white"
                          />
                        </div>
                        <p className="font-medium text-ink">
                          {dispute.booking.category.name} · {dispute.booking.client.name} vs{" "}
                          {dispute.booking.provider.user.name}
                        </p>
                      </div>
                      <span
                        className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${reasonBadgeColor(dispute.reason)}`}
                      >
                        {dispute.reason.replace(/_/g, " ")}
                      </span>
                      <p className="mt-2 text-sm text-ink-soft">{dispute.description}</p>
                      <p className="mt-1 text-xs text-ink-faint">Raised by {dispute.raisedBy.name}</p>
                    </div>
                  }
                >
                  <div className="space-y-4">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                        Booking timeline
                      </p>
                      <BookingStepper status={dispute.booking.status} />
                    </div>

                    {dispute.booking.photos.length > 0 ? (
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                          Job photos
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {dispute.booking.photos.map((photo) => (
                            <a key={photo} href={photo} target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden rounded-lg">
                              <Image src={photo} alt="Job evidence" fill sizes="120px" className="object-cover" />
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {dispute.photos.length > 0 ? (
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                          Evidence attached to dispute
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {dispute.photos.map((photo) => (
                            <a key={photo} href={photo} target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden rounded-lg">
                              <Image src={photo} alt="Dispute evidence" fill sizes="120px" className="object-cover" />
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                        Conversation history
                      </p>
                      <MessageTranscript
                        messages={dispute.booking.messages.map((message) => ({
                          id: message.id,
                          senderName: message.sender.name,
                          content: message.content,
                          createdAt: message.createdAt,
                        }))}
                      />
                    </div>

                    <p className="text-xs text-ink-faint">
                      This provider has {priorDisputes} prior dispute{priorDisputes === 1 ? "" : "s"} and {strikeCount}{" "}
                      strike{strikeCount === 1 ? "" : "s"} on record.
                    </p>

                    <ResolveDisputeForm disputeId={dispute.id} />
                  </div>
                </Expandable>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
