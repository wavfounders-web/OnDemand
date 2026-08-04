import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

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
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Wallet</h1>

      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Total paid</p>
          <p className="mt-1 text-2xl font-semibold text-neutral-900">J${totalSpent.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Total refunded</p>
          <p className="mt-1 text-2xl font-semibold text-neutral-900">J${totalRefunded.toLocaleString()}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white">
        {payments.length === 0 ? (
          <p className="p-8 text-center text-neutral-500">No transactions yet.</p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    {TYPE_LABELS[payment.type]} — {payment.booking.category.name}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {payment.createdAt.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    payment.type === "REFUND" ? "text-emerald-600" : "text-neutral-900"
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
