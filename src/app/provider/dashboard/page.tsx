import Link from "next/link";
import { redirect } from "next/navigation";
import { Inbox, Briefcase, Wallet, Power } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireStaleRequests } from "@/lib/services/booking";
import { toggleAvailabilityAction } from "@/app/provider/actions";
import type { BookingStatus } from "@/generated/prisma/enums";

const ACTIVE_STATUSES: BookingStatus[] = ["CONFIRMED", "ON_THE_WAY", "IN_PROGRESS"];

export default async function ProviderDashboardPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  await expireStaleRequests();

  const providerId = session.user.providerProfileId;

  const [provider, pendingCount, activeCount, payments] = await Promise.all([
    prisma.providerProfile.findUniqueOrThrow({ where: { id: providerId } }),
    prisma.booking.count({ where: { providerId, status: "REQUESTED" } }),
    prisma.booking.count({ where: { providerId, status: { in: ACTIVE_STATUSES } } }),
    prisma.payment.findMany({
      where: {
        booking: { providerId },
        status: "SUCCEEDED",
        type: { in: ["DEPOSIT", "FINAL"] },
      },
    }),
  ]);

  const lifetimeEarnings = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

  const isPending = provider.verificationStatus === "PENDING";
  const isRejected = provider.verificationStatus === "REJECTED";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {isPending || isRejected ? (
        <div
          className={`rounded-2xl border p-4 text-sm ${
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

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
        <div>
          <p className="text-sm text-neutral-500">Availability</p>
          <p className="font-medium text-neutral-900">
            {provider.available ? "Accepting new requests" : "Paused — not visible to clients"}
          </p>
        </div>
        <form action={toggleAvailabilityAction}>
          <button
            type="submit"
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              provider.available
                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
            }`}
          >
            <Power className="h-4 w-4" />
            {provider.available ? "Available" : "Paused"}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/provider/requests"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-blue-400"
        >
          <Inbox className="mb-2 h-5 w-5 text-brand-blue-600" />
          <p className="text-2xl font-semibold text-neutral-900">{pendingCount}</p>
          <p className="text-sm text-neutral-500">Pending requests</p>
        </Link>
        <Link
          href="/provider/jobs"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-blue-400"
        >
          <Briefcase className="mb-2 h-5 w-5 text-blue-500" />
          <p className="text-2xl font-semibold text-neutral-900">{activeCount}</p>
          <p className="text-sm text-neutral-500">Active jobs</p>
        </Link>
        <Link
          href="/provider/earnings"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-blue-400"
        >
          <Wallet className="mb-2 h-5 w-5 text-emerald-500" />
          <p className="text-2xl font-semibold text-neutral-900">
            J${lifetimeEarnings.toLocaleString()}
          </p>
          <p className="text-sm text-neutral-500">Lifetime earnings</p>
        </Link>
      </div>
    </div>
  );
}
