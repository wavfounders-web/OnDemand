import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Calendar, Banknote, Receipt } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { confirmCheckoutSession } from "@/lib/services/checkout";
import { expireStaleRequests } from "@/lib/services/booking";
import { expireStaleDispatches } from "@/lib/services/dispatch";
import { BookingStepper } from "@/components/shared/booking-stepper";
import { BookingChat } from "@/components/shared/booking-chat";
import { BookingLocationMap } from "@/components/client/booking-location-map-loader";
import { BeforeAfterSlider } from "@/components/shared/before-after-slider";
import { CancelBookingForm } from "@/components/client/cancel-booking-form";
import { LeaveReviewForm } from "@/components/client/leave-review-form";
import { RaiseDisputeForm } from "@/components/client/raise-dispute-form";
import { payDepositAction, payFinalAction } from "./actions";

import { Button } from "@/components/ui/button";
interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ session_id?: string }>;
}

const CANCELLABLE_STATUSES = new Set(["REQUESTED", "ACCEPTED", "CONFIRMED", "ON_THE_WAY"]);
const REVIEWABLE_STATUSES = new Set(["COMPLETED", "FINAL_PAID", "CLOSED"]);
const DISPUTABLE_STATUSES = new Set(["COMPLETED", "FINAL_PAID", "CLOSED"]);

export default async function BookingDetailPage({ params, searchParams }: BookingDetailPageProps) {
  const { id } = await params;
  const { session_id: sessionId } = await searchParams;
  const session = await auth();
  if (!session?.user?.isClient) redirect("/login");

  await Promise.all([expireStaleRequests(), expireStaleDispatches()]);
  if (sessionId) {
    await confirmCheckoutSession(sessionId, session.user.id);
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      category: true,
      provider: { include: { user: true } },
      reviews: { where: { reviewerId: session.user.id } },
    },
  });

  if (!booking || booking.clientId !== session.user.id) {
    notFound();
  }

  const payDeposit = payDepositAction.bind(null, booking.id);
  const payFinal = payFinalAction.bind(null, booking.id);
  const hasReviewed = booking.reviews.length > 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-hairline bg-panel p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-ink">{booking.category.name}</h1>
            <p className="text-sm text-ink-faint">with {booking.provider.user.name}</p>
          </div>
          <BookingStepper status={booking.status} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 text-sm text-ink-soft sm:grid-cols-2">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-ink-faint" />
            {booking.scheduledDate.toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-ink-faint" />
            {booking.addressLine}, {booking.parish.replace("_", " ")}
          </p>
        </div>

        <div className="mt-5">
          <BookingLocationMap
            jobLatitude={booking.latitude}
            jobLongitude={booking.longitude}
            jobParish={booking.parish}
            providerName={booking.provider.user.name ?? "Your pro"}
            providerParish={booking.provider.user.parish}
          />
        </div>

        <div className="mt-5 rounded-xl border border-hairline bg-panel-muted p-4">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <Banknote className="h-3.5 w-3.5" />
            Cost breakdown
          </p>
          <div className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-soft">Deposit (20%, due on acceptance)</span>
              <span className="font-medium text-ink">
                J${Number(booking.depositAmount).toLocaleString()}
                {booking.depositPaid ? (
                  <span className="ml-2 text-xs font-medium text-emerald-600">Paid</span>
                ) : (
                  <span className="ml-2 text-xs font-medium text-ink-faint">Pending</span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-soft">Balance (80%, due on completion)</span>
              <span className="font-medium text-ink">
                J${Number(booking.finalAmount).toLocaleString()}
                {booking.finalPaid ? (
                  <span className="ml-2 text-xs font-medium text-emerald-600">Paid</span>
                ) : (
                  <span className="ml-2 text-xs font-medium text-ink-faint">Pending</span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-hairline pt-1.5 font-semibold text-ink">
              <span>Total</span>
              <span>
                J${(Number(booking.depositAmount) + Number(booking.finalAmount)).toLocaleString()}
              </span>
            </div>
          </div>
          {booking.depositPaid || booking.finalPaid ? (
            <Link
              href={`/client/bookings/${booking.id}/receipt`}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-green-600 hover:text-brand-green-700"
            >
              <Receipt className="h-3.5 w-3.5" />
              View receipt
            </Link>
          ) : null}
        </div>

        <p className="mt-4 text-sm text-ink-soft">{booking.description}</p>

        {booking.photos.length > 0 && booking.afterPhotos.length > 0 ? (
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">Job photos</p>
            <BeforeAfterSlider beforeUrl={booking.photos[0]} afterUrl={booking.afterPhotos[0]} />
          </div>
        ) : booking.photos.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {booking.photos.map((url) => (
              <div key={url} className="relative h-20 w-20 overflow-hidden rounded-lg">
                <Image src={url} alt="Job reference" fill sizes="80px" className="object-cover" />
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          {booking.status === "ACCEPTED" && !booking.depositPaid ? (
            <form action={payDeposit}>
              <Button variant="unstyled" size="unstyled"
                type="submit"
                className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700"
              >
                Pay 20% deposit: J${Number(booking.depositAmount).toLocaleString()}
              </Button>
            </form>
          ) : null}

          {booking.status === "COMPLETED" && !booking.finalPaid ? (
            <form action={payFinal}>
              <Button variant="unstyled" size="unstyled"
                type="submit"
                className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700"
              >
                Pay final balance: J${Number(booking.finalAmount).toLocaleString()}
              </Button>
            </form>
          ) : null}

          {CANCELLABLE_STATUSES.has(booking.status) ? <CancelBookingForm bookingId={booking.id} /> : null}
        </div>
      </div>

      {booking.status !== "REQUESTED" && booking.status !== "EXPIRED" ? (
        <BookingChat bookingId={booking.id} currentUserId={session.user.id} />
      ) : null}

      {REVIEWABLE_STATUSES.has(booking.status) && !hasReviewed ? (
        <LeaveReviewForm bookingId={booking.id} />
      ) : null}

      {DISPUTABLE_STATUSES.has(booking.status) ? <RaiseDisputeForm bookingId={booking.id} /> : null}
    </div>
  );
}
