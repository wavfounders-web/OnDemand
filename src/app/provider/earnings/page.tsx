import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProviderEarningsPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  const providerId = session.user.providerProfileId;

  const [payments, payouts] = await Promise.all([
    prisma.payment.findMany({
      where: { booking: { providerId }, status: "SUCCEEDED", type: { in: ["DEPOSIT", "FINAL"] } },
      include: { booking: { include: { category: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payout.findMany({ where: { providerId }, orderBy: { periodEnd: "desc" } }),
  ]);

  const totalEarned = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const totalPaidOut = payouts
    .filter((payout) => payout.status === "PAID")
    .reduce((sum, payout) => sum + Number(payout.amount), 0);
  const pendingPayout = totalEarned - totalPaidOut;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Earnings</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Lifetime earned</p>
          <p className="mt-1 text-2xl font-semibold text-neutral-900">J${totalEarned.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Paid out</p>
          <p className="mt-1 text-2xl font-semibold text-neutral-900">J${totalPaidOut.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-brand-blue-100 bg-brand-blue-50 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-brand-blue-600">Pending payout</p>
          <p className="mt-1 text-2xl font-semibold text-brand-blue-700">J${pendingPayout.toLocaleString()}</p>
        </div>
      </div>

      <p className="text-sm text-neutral-500">
        Payouts run weekly in a batch to your registered bank account.
      </p>

      <div className="rounded-2xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 p-4">
          <h2 className="text-sm font-semibold text-neutral-700">Recent transactions</h2>
        </div>
        {payments.length === 0 ? (
          <p className="p-8 text-center text-neutral-500">No earnings yet.</p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    {payment.type === "DEPOSIT" ? "Deposit" : "Final payment"} — {payment.booking.category.name}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {payment.createdAt.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <span className="text-sm font-semibold text-neutral-900">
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
