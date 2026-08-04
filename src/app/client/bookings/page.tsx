import Link from "next/link";
import { Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { expireStaleRequests } from "@/lib/services/booking";
import { BOOKING_STATUS_LABELS } from "@/lib/booking-constants";

const STATUS_TONE: Record<string, string> = {
  REQUESTED: "bg-neutral-100 text-neutral-600",
  ACCEPTED: "bg-brand-blue-100 text-brand-blue-700",
  DEPOSIT_PAID: "bg-brand-blue-100 text-brand-blue-700",
  CONFIRMED: "bg-brand-blue-100 text-brand-blue-700",
  ON_THE_WAY: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  FINAL_PAID: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-neutral-200 text-neutral-600",
  EXPIRED: "bg-neutral-200 text-neutral-600",
  DISPUTED: "bg-red-100 text-red-700",
};

export default async function MyBookingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  await expireStaleRequests();

  const bookings = await prisma.booking.findMany({
    where: { clientId: session.user.id },
    include: { category: true, provider: { include: { user: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center text-neutral-500">
          No bookings yet.{" "}
          <Link href="/client/dashboard" className="text-brand-blue-700 underline">
            Browse providers
          </Link>{" "}
          to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              href={`/client/bookings/${booking.id}`}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-brand-blue-400"
            >
              <div>
                <p className="font-medium text-neutral-900">{booking.category.name}</p>
                <p className="flex items-center gap-1 text-sm text-neutral-500">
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
