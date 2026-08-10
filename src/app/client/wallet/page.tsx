import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";

const TYPE_LABELS: Record<string, string> = {
  DEPOSIT: "Deposit",
  FINAL: "Final payment",
  REFUND: "Refund",
};

export default async function WalletPage() {
  const session = await auth();
  if (!session?.user) return null;

  const payments = await prisma.payment.findMany({
    where: { booking: { clientId: session.user.id } },
    include: { booking: { include: { category: true } } },
    orderBy: { createdAt: "desc" },
  });

  const totalSpent = payments
    .filter((payment) => payment.status === "SUCCEEDED" && payment.type !== "REFUND")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const totalRefunded = payments
    .filter((payment) => payment.status === "SUCCEEDED" && payment.type === "REFUND")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader pretitle="Client" title="Wallet" description="Your payments and refunds" />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-hairline bg-panel p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">Total paid</p>
          <p className="mt-1 text-2xl font-semibold text-ink">J${totalSpent.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-hairline bg-panel p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">Total refunded</p>
          <p className="mt-1 text-2xl font-semibold text-ink">J${totalRefunded.toLocaleString()}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-hairline bg-panel">
        {payments.length === 0 ? (
          <p className="p-8 text-center text-ink-faint">No transactions yet.</p>
        ) : (
          <div className="divide-y divide-hairline">
            {payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {TYPE_LABELS[payment.type]} · {payment.booking.category.name}
                  </p>
                  <p className="text-xs text-ink-faint">
                    {payment.createdAt.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    payment.type === "REFUND" ? "text-emerald-600" : "text-ink"
                  }`}
                >
                  {payment.type === "REFUND" ? "+" : "-"}J${Number(payment.amount).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
