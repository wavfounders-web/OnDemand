"use client";

import { useActionState, useState } from "react";
import { raiseDisputeAction, type FormActionState } from "@/app/client/bookings/[id]/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const REASONS: { value: string; label: string }[] = [
  { value: "JOB_NOT_COMPLETED", label: "Job not completed as described" },
  { value: "NO_SHOW", label: "Provider did not show up" },
  { value: "PROPERTY_DAMAGE", label: "Property damage" },
  { value: "PAYMENT_DISCREPANCY", label: "Payment or refund discrepancy" },
  { value: "OTHER", label: "Other" },
];

const initialState: FormActionState = {};

export function RaiseDisputeForm({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const action = raiseDisputeAction.bind(null, bookingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (state.success) {
    return (
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Dispute submitted. Our team will review and reach out.
      </p>
    );
  }

  if (!open) {
    return (
      <Button variant="unstyled" size="unstyled"
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-medium text-ink-faint underline decoration-dotted hover:text-ink-soft"
      >
        Something wrong with this job? Raise a dispute
      </Button>
    );
  }

  return (
    <form action={formAction} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <label htmlFor="reason" className="mb-1 block text-sm font-medium text-ink-soft">
        Reason
      </label>
      <select id="reason" name="reason" required className="mb-3 w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm">
        {REASONS.map((reason) => (
          <option key={reason.value} value={reason.value}>
            {reason.label}
          </option>
        ))}
      </select>
      <label htmlFor="description" className="mb-1 block text-sm font-medium text-ink-soft">
        Describe the issue
      </label>
      <textarea id="description" name="description" required rows={3} className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm" />

      <label htmlFor="photos" className="mb-1 mt-3 block text-sm font-medium text-ink-soft">
        Attach photos (up to 4, optional)
      </label>
      <Input
        id="photos"
        name="photos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="w-full text-sm"
      />

      {state.error ? <p className="mt-1 text-sm text-red-600">{state.error}</p> : null}
      <div className="mt-3 flex gap-2">
        <Button variant="unstyled" size="unstyled"
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:opacity-50"
        >
          {isPending ? "Submitting…" : "Submit dispute"}
        </Button>
        <Button variant="unstyled" size="unstyled" type="button" onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft hover:bg-panel-subtle">
          Cancel
        </Button>
      </div>
    </form>
  );
}
