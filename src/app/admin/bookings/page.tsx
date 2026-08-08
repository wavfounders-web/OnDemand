import { prisma } from "@/lib/prisma";
import { BOOKING_STATUS_LABELS, bookingStatusColor } from "@/lib/booking-constants";
import type { BookingStatus } from "@/generated/prisma/enums";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { Pagination } from "@/components/shared/pagination";
import { StatusFilter } from "./status-filter";
import { DispatchTimelineRow } from "./dispatch-timeline-row";

const PAGE_SIZE = 25;

interface AdminBookingsPageProps {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}

export default async function AdminBookingsPage({ searchParams }: AdminBookingsPageProps) {
  const { q, status: statusParam, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const status = statusParam && statusParam in BOOKING_STATUS_LABELS ? (statusParam as BookingStatus) : undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { client: { name: { contains: q, mode: "insensitive" as const } } },
            { provider: { user: { name: { contains: q, mode: "insensitive" as const } } } },
          ],
        }
      : {}),
  };

  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: {
        client: true,
        provider: { include: { user: true } },
        category: true,
        dispatchAttempts: {
          include: { provider: { include: { user: true } } },
          orderBy: { offeredAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        pretitle="Operations"
        title="Bookings"
        description={`${total} booking${total === 1 ? "" : "s"}`}
        actions={
          <>
            <SearchInput placeholder="Search client or provider…" />
            <StatusFilter options={Object.entries(BOOKING_STATUS_LABELS).map(([value, label]) => ({ value, label }))} />
          </>
        }
      />

      <div className="overflow-x-auto rounded-2xl border border-hairline bg-panel">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Deposit</th>
              <th className="px-4 py-3">Final</th>
              <th className="px-4 py-3" aria-label="Dispatch timeline" />
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {bookings.map((booking) => (
              <DispatchTimelineRow
                key={booking.id}
                colSpan={7}
                attempts={booking.dispatchAttempts.map((attempt) => ({
                  id: attempt.id,
                  providerName: attempt.provider.user.name,
                  score: attempt.score,
                  status: attempt.status,
                  offeredAt: attempt.offeredAt.toISOString(),
                  respondedAt: attempt.respondedAt ? attempt.respondedAt.toISOString() : null,
                }))}
              >
                <td className="px-4 py-3 font-medium text-ink">{booking.category.name}</td>
                <td className="px-4 py-3 text-ink-faint">{booking.client.name}</td>
                <td className="px-4 py-3 text-ink-faint">{booking.provider.user.name}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${bookingStatusColor(booking.status)}`}>
                    {BOOKING_STATUS_LABELS[booking.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-faint">
                  J${Number(booking.depositAmount).toLocaleString()} {booking.depositPaid ? "✓" : ""}
                </td>
                <td className="px-4 py-3 text-ink-faint">
                  J${Number(booking.finalAmount).toLocaleString()} {booking.finalPaid ? "✓" : ""}
                </td>
              </DispatchTimelineRow>
            ))}
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-ink-faint">
                  No bookings match your filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        makeHref={(targetPage) => {
          const params = new URLSearchParams();
          if (q) params.set("q", q);
          if (status) params.set("status", status);
          params.set("page", String(targetPage));
          return `/admin/bookings?${params.toString()}`;
        }}
      />
    </div>
  );
}
