"use client";

import { useActionState, useState } from "react";
import { cancelJobAction, type FormActionState } from "@/app/provider/actions";

import { Button } from "@/components/ui/button";
const initialState: FormActionState = {};

export function CancelJobForm({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const action = cancelJobAction.bind(null, bookingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (state.success) {
    return <p className="text-sm text-ink-faint">Job cancelled.</p>;
  }

  if (!open) {
    return (
      <Button variant="unstyled" size="unstyled"
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        Cancel job
      </Button>
    );
  }

  return (
    <form action={formAction} className="rounded-xl border border-red-200 bg-red-50 p-4">
      <p className="mb-2 text-sm text-red-800">
        Cancelling after acceptance refunds the client&apos;s deposit in full and adds a strike to
        your account. Three strikes flags your account for admin review.
      </p>
      <label htmlFor="reason" className="mb-1 block text-sm font-medium text-ink-soft">
        Reason
      </label>
      <textarea id="reason" name="reason" required rows={2} className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm" />
      {state.error ? <p className="mt-1 text-sm text-red-600">{state.error}</p> : null}
      <div className="mt-3 flex gap-2">
        <Button variant="unstyled" size="unstyled"
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {isPending ? "Cancelling…" : "Confirm cancellation"}
        </Button>
        <Button variant="unstyled" size="unstyled" type="button" onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft hover:bg-panel-subtle">
          Never mind
        </Button>
      </div>
    </form>
  );
}
