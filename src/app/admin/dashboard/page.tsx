import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";
import {
  Users,
  ShieldCheck,
  ClipboardList,
  AlertTriangle,
  Banknote,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { expireStaleRequests } from "@/lib/services/booking";
import { expireStaleDispatches } from "@/lib/services/dispatch";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { BarChart } from "@/components/shared/bar-chart";
import { ParishActivityMap } from "@/components/shared/parish-activity-map-loader";
import { getPeriodStats } from "@/lib/admin-stats";

const ACTIVITY_CHART_DAYS = 14;

interface ActivityEvent {
  id: string;
  description: string;
  timestamp: Date;
  href: string;
  icon: LucideIcon;
}

function daysWaiting(since: Date): string {
  const days = Math.floor((Date.now() - since.getTime()) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "waiting less than a day";
  return `oldest waiting ${days} day${days === 1 ? "" : "s"}`;
}

export default async function AdminDashboardPage() {
  await Promise.all([expireStaleRequests(), expireStaleDispatches()]);

  const [
    userCount,
    providerCount,
    pendingVerifications,
    bookingCount,
    openDisputes,
    payments,
    oldestPendingVerification,
    oldestOpenDispute,
    recentBookings,
    recentDisputes,
    recentVerifications,
    userStats,
    bookingStats,
    gmvStats,
    bookingActivity,
    bookingsByParish,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.providerProfile.count(),
    prisma.providerProfile.count({ where: { verificationStatus: "PENDING" } }),
    prisma.booking.count(),
    prisma.dispute.count({ where: { status: { in: ["OPEN", "UNDER_REVIEW"] } } }),
    prisma.payment.findMany({ where: { status: "SUCCEEDED", type: { in: ["DEPOSIT", "FINAL"] } } }),
    prisma.providerProfile.findFirst({
      where: { verificationStatus: "PENDING" },
      orderBy: { updatedAt: "asc" },
      select: { updatedAt: true },
    }),
    prisma.dispute.findFirst({
      where: { status: { in: ["OPEN", "UNDER_REVIEW"] } },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
    }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { category: true, client: true },
    }),
    prisma.dispute.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { booking: { include: { category: true } } },
    }),
    prisma.providerProfile.findMany({
      where: { verificationStatus: "PENDING" },
      take: 5,
      orderBy: { updatedAt: "desc" },
      include: { user: true },
    }),
    getPeriodStats((start, end) => prisma.user.count({ where: { createdAt: { gte: start, lt: end } } })),
    getPeriodStats((start, end) => prisma.booking.count({ where: { createdAt: { gte: start, lt: end } } })),
    getPeriodStats(async (start, end) => {
      const periodPayments = await prisma.payment.findMany({
        where: { status: "SUCCEEDED", type: { in: ["DEPOSIT", "FINAL"] }, createdAt: { gte: start, lt: end } },
      });
      return periodPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    }),
    getPeriodStats(
      (start, end) => prisma.booking.count({ where: { createdAt: { gte: start, lt: end } } }),
      ACTIVITY_CHART_DAYS
    ),
    prisma.booking.groupBy({ by: ["parish"], _count: true }),
  ]);

  const bookingsByParishData = bookingsByParish.map((row) => ({ parish: row.parish, value: row._count }));

  const gmv = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const now = new Date();
  const bookingActivityData = bookingActivity.dailyValues.map((value, index) => {
    const date = new Date(now.getTime() - (ACTIVITY_CHART_DAYS - index - 1) * 24 * 60 * 60 * 1000);
    return { label: format(date, "d"), value };
  });
  const newUsersThisWeek = userStats.dailyValues.reduce((sum, value) => sum + value, 0);
  const newBookingsThisWeek = bookingStats.dailyValues.reduce((sum, value) => sum + value, 0);
  const gmvThisWeek = gmvStats.dailyValues.reduce((sum, value) => sum + value, 0);

  const cards = [
    {
      label: "Users",
      value: userCount,
      icon: Users,
      href: "/admin/users",
      deltaPct: userStats.deltaPct,
      context: `${newUsersThisWeek} new this week`,
      sparklineData: userStats.dailyValues,
    },
    {
      label: "Providers",
      value: providerCount,
      icon: UserCheck,
      href: "/admin/users",
      context: userCount > 0 ? `${Math.round((providerCount / userCount) * 100)}% of all users` : undefined,
    },
    {
      label: "Pending verifications",
      value: pendingVerifications,
      icon: ShieldCheck,
      href: "/admin/verification",
      context: oldestPendingVerification ? daysWaiting(oldestPendingVerification.updatedAt) : "all caught up",
    },
    {
      label: "Total bookings",
      value: bookingCount,
      icon: ClipboardList,
      href: "/admin/bookings",
      deltaPct: bookingStats.deltaPct,
      context: `${newBookingsThisWeek} new this week`,
      sparklineData: bookingStats.dailyValues,
    },
    {
      label: "Open disputes",
      value: openDisputes,
      icon: AlertTriangle,
      href: "/admin/disputes",
      context: oldestOpenDispute ? daysWaiting(oldestOpenDispute.createdAt) : "all caught up",
    },
    {
      label: "Gross volume",
      value: `J$${gmv.toLocaleString()}`,
      icon: Banknote,
      href: "/admin/bookings",
      deltaPct: gmvStats.deltaPct,
      context: `J$${gmvThisWeek.toLocaleString()} this week`,
      sparklineData: gmvStats.dailyValues,
    },
  ];

  const activity: ActivityEvent[] = [
    ...recentBookings.map((booking) => ({
      id: `booking-${booking.id}`,
      description: `${booking.category.name} booked by ${booking.client.name}`,
      timestamp: booking.createdAt,
      href: "/admin/bookings",
      icon: ClipboardList,
    })),
    ...recentDisputes.map((dispute) => ({
      id: `dispute-${dispute.id}`,
      description: `Dispute raised: ${dispute.reason.replace(/_/g, " ").toLowerCase()} for ${dispute.booking.category.name}`,
      timestamp: dispute.createdAt,
      href: "/admin/disputes",
      icon: AlertTriangle,
    })),
    ...recentVerifications.map((provider) => ({
      id: `verification-${provider.id}`,
      description: `${provider.user.name} submitted for verification`,
      timestamp: provider.updatedAt,
      href: "/admin/verification",
      icon: ShieldCheck,
    })),
  ]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader pretitle="Operations" title="Dashboard" description="Live snapshot of the marketplace" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-hairline bg-panel p-5">
          <h2 className="mb-1 text-sm font-semibold text-ink">Bookings by parish</h2>
          <p className="mb-4 text-xs text-ink-faint">Where jobs are happening across Jamaica.</p>
          <ParishActivityMap data={bookingsByParishData} valueLabel="bookings" />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-hairline bg-panel p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink">Booking activity: last {ACTIVITY_CHART_DAYS} days</h2>
        <BarChart data={bookingActivityData} />
      </div>

      <div className="mt-6 rounded-2xl border border-hairline bg-panel p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink">Recent activity</h2>
        {activity.length === 0 ? (
          <p className="text-sm text-ink-faint">Nothing has happened yet.</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {activity.map((event) => (
              <li key={event.id}>
                <Link href={event.href} className="flex items-center gap-3 py-3 transition hover:bg-panel-muted">
                  <event.icon className="h-4 w-4 shrink-0 text-brand-green-600" />
                  <p className="flex-1 text-sm text-ink-soft">{event.description}</p>
                  <p className="shrink-0 text-xs text-ink-faint">
                    {formatDistanceToNow(event.timestamp, { addSuffix: true })}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
