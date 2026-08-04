import { prisma } from "@/lib/prisma";
import { BOOKING_STATUS_LABELS } from "@/lib/booking-constants";

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: { client: true, provider: { include: { user: true } }, category: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Bookings</h1>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-400">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Deposit</th>
              <th className="px-4 py-3">Final</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td className="px-4 py-3 font-medium text-neutral-900">{booking.category.name}</td>
                <td className="px-4 py-3 text-neutral-500">{booking.client.name}</td>
                <td className="px-4 py-3 text-neutral-500">{booking.provider.user.name}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">
                    {BOOKING_STATUS_LABELS[booking.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  J${Number(booking.depositAmount).toLocaleString()} {booking.depositPaid ? "✓" : ""}
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  J${Number(booking.finalAmount).toLocaleString()} {booking.finalPaid ? "✓" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
