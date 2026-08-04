import { redirect } from "next/navigation";
import { Calendar, MapPin } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireStaleRequests } from "@/lib/services/booking";
import { RequestActions } from "./request-actions";

export default async function ProviderRequestsPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  await expireStaleRequests();

  const requests = await prisma.booking.findMany({
    where: { providerId: session.user.providerProfileId, status: "REQUESTED" },
    include: { client: true, category: true },
    orderBy: { requestedAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Requests</h1>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center text-neutral-500">
          No pending requests right now.
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <div key={request.id} className="rounded-xl border border-neutral-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-neutral-900">
                    {request.category.name} — {request.client.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {request.scheduledDate.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {request.parish.replace("_", " ")} (exact address shared after you accept)
                  </p>
                  <p className="mt-2 text-sm text-neutral-700">{request.description}</p>
                  <p className="mt-2 text-xs text-neutral-400">
                    Expires {request.expiresAt?.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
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
