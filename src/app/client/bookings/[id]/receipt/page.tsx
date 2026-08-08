import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { PrintButton } from "@/components/shared/print-button";

const TYPE_LABEL: Record<string, string> = { DEPOSIT: "Deposit", FINAL: "Final payment" };

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.isClient) redirect("/login");

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      category: true,
      client: true,
      provider: { include: { user: true } },
      payments: { where: { status: "SUCCEEDED" }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!booking || booking.clientId !== session.user.id) notFound();
  if (booking.payments.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <Link href={`/client/bookings/${booking.id}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-faint hover:text-ink-soft">
          <ArrowLeft className="h-4 w-4" />
          Back to booking
        </Link>
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          No payments have been made on this booking yet.
        </div>
      </div>
    );
  }

  const totalPaid = booking.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/client/bookings/${booking.id}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-faint hover:text-ink-soft print:hidden"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to booking
      </Link>

      <div className="rounded-2xl border border-hairline bg-panel p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-green-600">Receipt</p>
        <h1 className="mt-1 text-xl font-semibold text-ink">{booking.category.name}</h1>
        <p className="text-sm text-ink-faint">with {booking.provider.user.name}</p>

        <div className="mt-5 flex items-center gap-2 text-sm text-ink-soft">
          <MapPin className="h-4 w-4 text-ink-faint" />
          {booking.addressLine}, {booking.parish.replace(/_/g, " ")}
        </div>

        <div className="mt-5 space-y-1.5 rounded-xl border border-hairline bg-panel-muted p-4 text-sm">
          {booking.payments.map((payment) => (
            <div key={payment.id} className="flex items-center justify-between">
              <span className="text-ink-soft">
                {TYPE_LABEL[payment.type] ?? payment.type}
                <span className="ml-2 text-xs text-ink-faint">{payment.transactionRef ?? ""}</span>
              </span>
              <span className="font-medium text-ink">J${Number(payment.amount).toLocaleString()}</span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-hairline pt-1.5 font-semibold text-ink">
            <span>Total paid</span>
            <span>J${totalPaid.toLocaleString()}</span>
          </div>
        </div>

        <p className="mt-4 text-xs text-ink-faint">
          Booked {booking.createdAt.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
        </p>

        <div className="mt-6 print:hidden">
          <PrintButton />
        </div>
      </div>
    </div>
  );
}
