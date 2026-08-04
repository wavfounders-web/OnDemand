import { Check } from "lucide-react";
import { BOOKING_STEPPER_STATUSES, BOOKING_STATUS_LABELS } from "@/lib/booking-constants";
import type { BookingStatus } from "@/generated/prisma/enums";

const EXCEPTION_LABELS: Partial<Record<BookingStatus, { label: string; tone: string }>> = {
  CANCELLED: { label: "Cancelled", tone: "bg-neutral-200 text-neutral-700" },
  EXPIRED: { label: "Expired", tone: "bg-neutral-200 text-neutral-700" },
  DISPUTED: { label: "Disputed", tone: "bg-red-100 text-red-700" },
};

export function BookingStepper({ status }: { status: BookingStatus }) {
  const exception = EXCEPTION_LABELS[status];
  if (exception) {
    return (
      <div className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${exception.tone}`}>
        {exception.label}
      </div>
    );
  }

  const currentIndex = BOOKING_STEPPER_STATUSES.indexOf(status);
  const effectiveIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <ol className="flex flex-wrap gap-2">
      {BOOKING_STEPPER_STATUSES.map((step, index) => {
        const isDone = index < effectiveIndex;
        const isCurrent = index === effectiveIndex;
        return (
          <li
            key={step}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              isDone
                ? "bg-emerald-100 text-emerald-700"
                : isCurrent
                ? "bg-brand-blue-100 text-brand-blue-700"
                : "bg-neutral-100 text-neutral-400"
            }`}
          >
            {isDone ? <Check className="h-3 w-3" /> : null}
            {BOOKING_STATUS_LABELS[step]}
          </li>
        );
      })}
    </ol>
  );
}
