import { notFound, redirect } from "next/navigation";
import { MapPin, Calendar, Banknote } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BookingStepper } from "@/components/shared/booking-stepper";
import { BookingChat } from "@/components/shared/booking-chat";
import { JobStatusActions } from "./job-status-actions";
import { CancelJobForm } from "./cancel-job-form";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

const CANCELLABLE_STATUSES = new Set(["ACCEPTED", "CONFIRMED", "ON_THE_WAY"]);

export default async function ProviderJobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { category: true, client: true, disputes: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  if (!booking || booking.providerId !== session.user.providerProfileId) {
    notFound();
  }

  const activeDispute = booking.disputes[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-neutral-900">{booking.category.name}</h1>
            <p className="text-sm text-neutral-500">for {booking.client.name}</p>
          </div>
          <BookingStepper status={booking.status} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 text-sm text-neutral-600 sm:grid-cols-2">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-neutral-400" />
            {booking.scheduledDate.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-neutral-400" />
            {booking.addressLine}, {booking.parish.replace("_", " ")}
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            <Banknote className="h-3.5 w-3.5" />
            Cost breakdown
          </p>
          <div className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Deposit (20%)</span>
              <span className="font-medium text-neutral-900">
                J${Number(booking.depositAmount).toLocaleString()}
                {booking.depositPaid ? (
                  <span className="ml-2 text-xs font-medium text-emerald-600">Paid</span>
                ) : (
                  <span className="ml-2 text-xs font-medium text-neutral-400">Pending</span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Balance (80%)</span>
              <span className="font-medium text-neutral-900">
                J${Number(booking.finalAmount).toLocaleString()}
                {booking.finalPaid ? (
                  <span className="ml-2 text-xs font-medium text-emerald-600">Paid</span>
                ) : (
                  <span className="ml-2 text-xs font-medium text-neutral-400">Pending</span>
                )}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-neutral-700">{booking.description}</p>

        {activeDispute ? (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-medium">Dispute open: {activeDispute.reason.replace(/_/g, " ")}</p>
            <p className="mt-1">{activeDispute.description}</p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <JobStatusActions bookingId={booking.id} status={booking.status} />
          {CANCELLABLE_STATUSES.has(booking.status) ? <CancelJobForm bookingId={booking.id} /> : null}
        </div>
      </div>

      {booking.status !== "REQUESTED" ? (
        <BookingChat bookingId={booking.id} currentUserId={session.user.id} />
      ) : null}
    </div>
  );
}
