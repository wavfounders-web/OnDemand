import Link from "next/link";
import { Search } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/shared/avatar";
import { expireStaleRequests } from "@/lib/services/booking";
import { expireStaleDispatches } from "@/lib/services/dispatch";
import { BOOKING_STATUS_LABELS, bookingStatusColor } from "@/lib/booking-constants";

import { Input } from "@/components/ui/input";
const EXAMPLE_CHIPS = [
  "Need an electrician",
  "Need a plumber",
  "My AC stopped cooling",
  "Need a cleaner",
  "Need a mason",
];

export const dynamic = "force-dynamic";

export default async function ClientHomePage() {
  const session = await auth();
  if (!session?.user) return null;

  await Promise.all([expireStaleRequests(), expireStaleDispatches()]);

  const [recentBookings, popularCategoriesRaw, savedAddresses] = await Promise.all([
    prisma.booking.findMany({
      where: { clientId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { category: true, provider: { include: { user: true } } },
    }),
    prisma.booking.groupBy({ by: ["categoryId"], _count: true }),
    prisma.savedAddress.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
  ]);

  const popularCategoryIds = [...popularCategoriesRaw]
    .sort((a, b) => b._count - a._count)
    .slice(0, 4)
    .map((row) => row.categoryId);
  const popularCategories = await prisma.serviceCategory.findMany({ where: { id: { in: popularCategoryIds } } });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-green-600">Client App</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
          What do you need help with today?
        </h1>
      </div>

      <form action="/client/request" method="GET" className="mb-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
          <Input
            type="text"
            name="description"
            placeholder='e.g. "I need someone to fix my leaking pipe"'
            className="w-full rounded-full border border-hairline-strong bg-panel py-4 pl-12 pr-4 text-base shadow-sm transition focus:border-brand-green-500"
          />
        </div>
      </form>

      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {EXAMPLE_CHIPS.map((chip) => (
          <Link
            key={chip}
            href={`/client/request?description=${encodeURIComponent(chip)}`}
            className="rounded-full border border-hairline bg-panel px-3.5 py-1.5 text-xs font-medium text-ink-soft transition hover:border-brand-green-400 hover:text-brand-green-700"
          >
            {chip}
          </Link>
        ))}
      </div>

      {recentBookings.length > 0 ? (
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold text-ink">Recent requests</h2>
          <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
            {recentBookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/client/bookings/${booking.id}`}
                className="flex items-center justify-between gap-3 p-4 transition hover:bg-panel-muted"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={booking.provider.user.photoUrl} name={booking.provider.user.name} size={36} />
                  <div>
                    <p className="text-sm font-medium text-ink">{booking.category.name}</p>
                    <p className="text-xs text-ink-faint">with {booking.provider.user.name}</p>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${bookingStatusColor(booking.status)}`}>
                  {BOOKING_STATUS_LABELS[booking.status]}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {popularCategories.length > 0 ? (
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold text-ink">Popular services</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {popularCategories.map((category) => (
              <Link
                key={category.id}
                href={`/client/request?description=${encodeURIComponent(`Need ${category.name}`)}`}
                className="rounded-xl border border-hairline bg-panel p-3 text-center text-sm font-medium text-ink-soft transition hover:border-brand-green-400"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Saved addresses</h2>
          <Link href="/client/profile/addresses" className="text-xs font-medium text-brand-green-600 hover:text-brand-green-700">
            Manage
          </Link>
        </div>
        {savedAddresses.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-hairline-strong bg-panel p-4 text-sm text-ink-faint">
            No saved addresses yet. Add one from your profile to speed up requests.
          </p>
        ) : (
          <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
            {savedAddresses.map((address) => (
              <div key={address.id} className="p-4">
                <p className="text-sm font-medium text-ink">{address.label}</p>
                <p className="text-xs text-ink-faint">
                  {address.addressLine}, {address.parish.replace(/_/g, " ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
