"use client";

import { useActionState, useState } from "react";
import { cancelJobAction, type FormActionState } from "@/app/provider/actions";

const initialState: FormActionState = {};

export function CancelJobForm({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const action = cancelJobAction.bind(null, bookingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (state.success) {
    return <p className="text-sm text-neutral-500">Job cancelled.</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        Cancel job
      </button>
    );
  }

  return (
    <form action={formAction} className="rounded-xl border border-red-200 bg-red-50 p-4">
      <p className="mb-2 text-sm text-red-800">
        Cancelling after acceptance refunds the client&apos;s deposit in full and adds a strike to
        your account. Three strikes flags your account for admin review.
      </p>
      <label htmlFor="reason" className="mb-1 block text-sm font-medium text-neutral-700">
        Reason
      </label>
      <textarea id="reason" name="reason" required rows={2} className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
      {state.error ? <p className="mt-1 text-sm text-red-600">{state.error}</p> : null}
      <div className="mt-3 flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {isPending ? "Cancelling…" : "Confirm cancellation"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100">
          Never mind
        </button>
      </div>
    </form>
  );
}
