"use client";

import { useActionState, useState } from "react";
import { verificationDecisionAction, type FormActionState } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
const initialState: FormActionState = {};

export function VerificationDecisionForm({ providerId }: { providerId: string }) {
  const [notesOpen, setNotesOpen] = useState(false);
  const approveAction = verificationDecisionAction.bind(null, providerId, "APPROVED");
  const rejectAction = verificationDecisionAction.bind(null, providerId, "REJECTED");

  const [approveState, approveFormAction, approvePending] = useActionState(approveAction, initialState);
  const [rejectState, rejectFormAction, rejectPending] = useActionState(rejectAction, initialState);

  if (approveState.success) return <p className="text-sm text-emerald-600">Approved.</p>;
  if (rejectState.success) return <p className="text-sm text-ink-faint">Rejected.</p>;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <form action={approveFormAction}>
          <Button variant="unstyled" size="unstyled"
            type="submit"
            disabled={approvePending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {approvePending ? "Approving…" : "Approve"}
          </Button>
        </form>
        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={() => setNotesOpen((value) => !value)}
          className="rounded-lg border border-hairline-strong px-4 py-2 text-sm font-medium text-ink-soft hover:bg-panel-subtle"
        >
          Reject…
        </Button>
      </div>

      {approveState.error ? <p className="text-sm text-red-600">{approveState.error}</p> : null}

      {notesOpen ? (
        <form action={rejectFormAction} className="rounded-xl border border-red-200 bg-red-50 p-3">
          <textarea
            name="notes"
            required
            rows={2}
            placeholder="Reason for rejection (shared with the provider)"
            className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
          />
          {rejectState.error ? <p className="mt-1 text-sm text-red-600">{rejectState.error}</p> : null}
          <Button variant="unstyled" size="unstyled"
            type="submit"
            disabled={rejectPending}
            className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            {rejectPending ? "Rejecting…" : "Confirm rejection"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
