import { redirect } from "next/navigation";
import { Calendar, MapPin, Banknote } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireStaleRequests } from "@/lib/services/booking";
import { expireStaleDispatches } from "@/lib/services/dispatch";
import { PageHeader } from "@/components/shared/page-header";
import { RequestActions } from "./request-actions";
import { OfferCountdown } from "./offer-countdown";

export default async function ProviderRequestsPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  await Promise.all([expireStaleRequests(), expireStaleDispatches()]);

  const requests = await prisma.booking.findMany({
    where: { providerId: session.user.providerProfileId, status: "REQUESTED" },
    include: { client: true, category: true },
    orderBy: { requestedAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        pretitle="Professional"
        title="Incoming Jobs"
        description={
          requests.length === 0
            ? "Nothing pending"
            : `${requests.length} job${requests.length === 1 ? "" : "s"} matched to you — respond before the offer moves on`
        }
      />

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          No incoming jobs right now. We&apos;ll match you automatically when one comes in.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {requests.map((request) => (
            <div key={request.id} className="rounded-xl border border-hairline bg-panel p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink">
                      {request.category.name} — {request.client.name}
                    </p>
                    {request.expiresAt ? <OfferCountdown expiresAt={request.expiresAt.toISOString()} /> : null}
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-ink-faint">
                    <Calendar className="h-3.5 w-3.5" />
                    {request.scheduledDate.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-ink-faint">
                    <MapPin className="h-3.5 w-3.5" />
                    {request.parish.replace(/_/g, " ")} (exact address shared after you accept)
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-ink-faint">
                    <Banknote className="h-3.5 w-3.5" />
                    Estimated earnings: J$
                    {(Number(request.depositAmount) + Number(request.finalAmount)).toLocaleString()}
                  </p>
                  <p className="mt-2 text-sm text-ink-soft">{request.description}</p>
                </div>
                <RequestActions bookingId={request.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
