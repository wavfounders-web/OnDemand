import { prisma } from "@/lib/prisma";
import { ResolveDisputeForm } from "./resolve-dispute-form";

export default async function AdminDisputesPage() {
  const disputes = await prisma.dispute.findMany({
    where: { status: { in: ["OPEN", "UNDER_REVIEW"] } },
    include: { booking: { include: { category: true, client: true, provider: { include: { user: true } } } }, raisedBy: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Disputes</h1>

      {disputes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center text-neutral-500">
          No open disputes.
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => (
            <div key={dispute.id} className="rounded-xl border border-red-200 bg-white p-5">
              <p className="font-medium text-neutral-900">
                {dispute.booking.category.name} — {dispute.booking.client.name} vs {dispute.booking.provider.user.name}
              </p>
              <p className="mt-1 text-sm font-medium text-red-600">{dispute.reason.replace(/_/g, " ")}</p>
              <p className="mt-1 text-sm text-neutral-600">{dispute.description}</p>
              <p className="mt-1 text-xs text-neutral-400">Raised by {dispute.raisedBy.name}</p>
              <ResolveDisputeForm disputeId={dispute.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
