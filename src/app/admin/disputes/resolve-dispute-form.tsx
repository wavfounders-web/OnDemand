"use client";

import { useActionState } from "react";
import { resolveDisputeAction, type FormActionState } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
const initialState: FormActionState = {};

export function ResolveDisputeForm({ disputeId }: { disputeId: string }) {
  const action = resolveDisputeAction.bind(null, disputeId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (state.success) {
    return <p className="text-sm text-emerald-600">Resolved.</p>;
  }

  return (
    <form action={formAction} className="mt-3 space-y-2 rounded-xl border border-hairline bg-panel-muted p-3">
      <div className="flex gap-2">
        <select name="resolution" required className="rounded-lg border border-hairline-strong px-3 py-2 text-sm">
          <option value="RESOLVED">Resolved in client&apos;s favor</option>
          <option value="REJECTED">Dispute rejected</option>
        </select>
        <select name="restoreBookingStatus" required className="rounded-lg border border-hairline-strong px-3 py-2 text-sm">
          <option value="CLOSED">Set booking: Closed</option>
          <option value="COMPLETED">Set booking: Completed</option>
          <option value="CANCELLED">Set booking: Cancelled</option>
        </select>
      </div>
      <textarea
        name="resolutionNotes"
        required
        rows={2}
        placeholder="Resolution notes"
        className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
      />
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Resolve dispute"}
      </Button>
    </form>
  );
}
