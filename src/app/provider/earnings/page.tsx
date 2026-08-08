import { redirect } from "next/navigation";
import { format } from "date-fns";
import { Wallet, Banknote, Clock } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { BarChart } from "@/components/shared/bar-chart";
import { getPeriodStats } from "@/lib/admin-stats";

const CHART_DAYS = 14;

export default async function ProviderEarningsPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  const providerId = session.user.providerProfileId;

  const earningsForRange = async (start: Date, end: Date) => {
    const periodPayments = await prisma.payment.findMany({
      where: {
        booking: { providerId },
        status: "SUCCEEDED",
        type: { in: ["DEPOSIT", "FINAL"] },
        createdAt: { gte: start, lt: end },
      },
    });
    return periodPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  };

  const [payments, payouts, nextPayout, weeklyStats, chartStats] = await Promise.all([
    prisma.payment.findMany({
      where: { booking: { providerId }, status: "SUCCEEDED", type: { in: ["DEPOSIT", "FINAL"] } },
      include: { booking: { include: { category: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payout.findMany({ where: { providerId }, orderBy: { periodEnd: "desc" } }),
    prisma.payout.findFirst({ where: { providerId, status: "PENDING" }, orderBy: { periodEnd: "asc" } }),
    getPeriodStats(earningsForRange),
    getPeriodStats(earningsForRange, CHART_DAYS),
  ]);

  const totalEarned = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const totalPaidOut = payouts
    .filter((payout) => payout.status === "PAID")
    .reduce((sum, payout) => sum + Number(payout.amount), 0);
  const pendingPayout = totalEarned - totalPaidOut;

  const now = new Date();
  const earningsChartData = chartStats.dailyValues.map((value, index) => {
    const date = new Date(now.getTime() - (CHART_DAYS - index - 1) * 24 * 60 * 60 * 1000);
    return { label: format(date, "d"), value };
  });
  const earningsThisWeek = weeklyStats.dailyValues.reduce((sum, value) => sum + value, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader pretitle="Professional" title="Earnings" description="Your lifetime and pending payouts" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Lifetime earned"
          value={`J$${totalEarned.toLocaleString()}`}
          icon={Wallet}
          href="/provider/earnings"
          deltaPct={weeklyStats.deltaPct}
          context={`J$${earningsThisWeek.toLocaleString()} this week`}
          sparklineData={weeklyStats.dailyValues}
        />
        <StatCard label="Paid out" value={`J$${totalPaidOut.toLocaleString()}`} icon={Banknote} href="/provider/earnings" />
        <StatCard
          label="Pending payout"
          value={`J$${pendingPayout.toLocaleString()}`}
          icon={Clock}
          href="/provider/earnings"
          context={
            nextPayout
              ? `Next payout for period ending ${format(nextPayout.periodEnd, "MMM d")}`
              : "Paid out weekly in a batch"
          }
        />
      </div>

      <div className="rounded-2xl border border-hairline bg-panel p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink">Earnings — last {CHART_DAYS} days</h2>
        <BarChart data={earningsChartData} formatValue={(value) => `J$${value.toLocaleString()}`} />
      </div>

      <div className="rounded-2xl border border-hairline bg-panel">
        <div className="border-b border-hairline p-4">
          <h2 className="text-sm font-semibold text-ink-soft">Recent transactions</h2>
        </div>
        {payments.length === 0 ? (
          <p className="p-8 text-center text-ink-faint">No earnings yet.</p>
        ) : (
          <div className="divide-y divide-hairline">
            {payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {payment.type === "DEPOSIT" ? "Deposit" : "Final payment"} — {payment.booking.category.name}
                  </p>
                  <p className="text-xs text-ink-faint">
                    {payment.createdAt.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink">
                  +J${Number(payment.amount).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
