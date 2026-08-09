import Link from "next/link";
import { Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { expireStaleRequests } from "@/lib/services/booking";
import { expireStaleDispatches } from "@/lib/services/dispatch";
import { BOOKING_STATUS_LABELS } from "@/lib/booking-constants";
import { PageHeader } from "@/components/shared/page-header";

const STATUS_TONE: Record<string, string> = {
  REQUESTED: "bg-panel-subtle text-ink-soft",
  ACCEPTED: "bg-brand-blue-100 text-brand-blue-700",
  DEPOSIT_PAID: "bg-brand-blue-100 text-brand-blue-700",
  CONFIRMED: "bg-brand-blue-100 text-brand-blue-700",
  ON_THE_WAY: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  FINAL_PAID: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-panel-subtle text-ink-soft",
  EXPIRED: "bg-panel-subtle text-ink-soft",
  DISPUTED: "bg-red-100 text-red-700",
};

export default async function MyBookingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  await Promise.all([expireStaleRequests(), expireStaleDispatches()]);

  const bookings = await prisma.booking.findMany({
    where: { clientId: session.user.id },
    include: { category: true, provider: { include: { user: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader pretitle="Client" title="My Bookings" description={`${bookings.length} booking${bookings.length === 1 ? "" : "s"}`} />

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          No bookings yet.{" "}
          <Link href="/client/request" className="text-brand-blue-700 underline">
            Request a pro
          </Link>{" "}
          to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              href={`/client/bookings/${booking.id}`}
              className="flex items-center justify-between rounded-xl border border-hairline bg-panel p-4 transition hover:border-brand-green-400"
            >
              <div>
                <p className="font-medium text-ink">{booking.category.name}</p>
                <p className="flex items-center gap-1 text-sm text-ink-faint">
                  <Calendar className="h-3.5 w-3.5" />
                  {booking.scheduledDate.toLocaleDateString("en-JM", { dateStyle: "medium" })} · with{" "}
                  {booking.provider.user.name}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_TONE[booking.status]}`}>
                {BOOKING_STATUS_LABELS[booking.status]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
