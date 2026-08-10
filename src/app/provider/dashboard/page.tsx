import Link from "next/link";
import { redirect } from "next/navigation";
import { Inbox, Briefcase, Wallet, Power } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireStaleRequests } from "@/lib/services/booking";
import { expireStaleDispatches } from "@/lib/services/dispatch";
import { toggleAvailabilityAction } from "@/app/provider/actions";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ParishMap } from "@/components/shared/parish-map-loader";
import { getPeriodStats } from "@/lib/admin-stats";
import type { BookingStatus } from "@/generated/prisma/enums";

import { Button } from "@/components/ui/button";
const ACTIVE_STATUSES: BookingStatus[] = ["CONFIRMED", "ON_THE_WAY", "IN_PROGRESS"];

export default async function ProviderDashboardPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  await Promise.all([expireStaleRequests(), expireStaleDispatches()]);

  const providerId = session.user.providerProfileId;

  const [provider, pendingCount, activeCount, payments, earningsStats] = await Promise.all([
    prisma.providerProfile.findUniqueOrThrow({ where: { id: providerId }, include: { user: true } }),
    prisma.booking.count({ where: { providerId, status: "REQUESTED" } }),
    prisma.booking.count({ where: { providerId, status: { in: ACTIVE_STATUSES } } }),
    prisma.payment.findMany({
      where: {
        booking: { providerId },
        status: "SUCCEEDED",
        type: { in: ["DEPOSIT", "FINAL"] },
      },
    }),
    getPeriodStats(async (start, end) => {
      const periodPayments = await prisma.payment.findMany({
        where: {
          booking: { providerId },
          status: "SUCCEEDED",
          type: { in: ["DEPOSIT", "FINAL"] },
          createdAt: { gte: start, lt: end },
        },
      });
      return periodPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    }),
  ]);

  const lifetimeEarnings = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const earningsThisWeek = earningsStats.dailyValues.reduce((sum, value) => sum + value, 0);

  const isPending = provider.verificationStatus === "PENDING";
  const isRejected = provider.verificationStatus === "REJECTED";

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader pretitle="Professional" title="Dashboard" description="Jobs matched to you, active work, and earnings" />

      {isPending || isRejected ? (
        <div
          className={`mb-6 rounded-2xl border p-4 text-sm ${
            isRejected ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {isRejected
            ? "Your verification was not approved. Review your documents and resubmit from your profile."
            : "Your account is awaiting admin verification. You won't appear in client searches until approved."}{" "}
          <Link href="/provider/profile" className="underline">
            Go to profile
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline bg-panel p-5">
            <div>
              <p className="text-sm text-ink-faint">Availability</p>
              <p className="font-medium text-ink">
                {provider.available ? "Accepting new requests" : "Paused: not visible to clients"}
              </p>
            </div>
            <form action={toggleAvailabilityAction}>
              <Button variant="unstyled" size="unstyled"
                type="submit"
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  provider.available
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    : "bg-panel-subtle text-ink-soft hover:bg-hairline-strong"
                }`}
              >
                <Power className="h-4 w-4" />
                {provider.available ? "Available" : "Paused"}
              </Button>
            </form>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Incoming jobs" value={pendingCount} icon={Inbox} href="/provider/requests" />
            <StatCard label="Active jobs" value={activeCount} icon={Briefcase} href="/provider/jobs" />
            <StatCard
              label="Lifetime earnings"
              value={`J$${lifetimeEarnings.toLocaleString()}`}
              icon={Wallet}
              href="/provider/earnings"
              deltaPct={earningsStats.deltaPct}
              context={`J$${earningsThisWeek.toLocaleString()} this week`}
              sparklineData={earningsStats.dailyValues}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-hairline bg-panel p-5">
          <h2 className="mb-1 text-sm font-semibold text-ink">Your service area</h2>
          <p className="mb-4 text-xs text-ink-faint">
            {provider.user.parish ? provider.user.parish.replace(/_/g, " ") : "No parish set"}
          </p>
          {provider.user.parish ? (
            <ParishMap parish={provider.user.parish} label={provider.user.name} />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-xl bg-panel-subtle text-center text-sm text-ink-faint">
              Set your parish in your profile to show it here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
