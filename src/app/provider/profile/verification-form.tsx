"use client";

import { useActionState } from "react";
import { submitVerificationDocumentsAction, type FormActionState } from "./actions";

const initialState: FormActionState = {};

const STATUS_COPY: Record<string, { label: string; tone: string }> = {
  PENDING: { label: "Awaiting review", tone: "bg-amber-100 text-amber-700" },
  APPROVED: { label: "Verified", tone: "bg-emerald-100 text-emerald-700" },
  REJECTED: { label: "Rejected — resubmit below", tone: "bg-red-100 text-red-700" },
};

export function VerificationForm({ status }: { status: string }) {
  const [state, formAction, isPending] = useActionState(submitVerificationDocumentsAction, initialState);
  const statusCopy = STATUS_COPY[status];

  return (
    <div className="space-y-4">
      {statusCopy ? (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${statusCopy.tone}`}>
          {statusCopy.label}
        </span>
      ) : null}

      <form action={formAction} className="flex flex-col gap-3">
        <div>
          <label htmlFor="idDocument" className="mb-1 block text-sm font-medium text-neutral-700">
            Government-issued ID
          </label>
          <input id="idDocument" name="idDocument" type="file" accept="image/*,.pdf" required className="w-full text-sm" />
        </div>
        <div>
          <label htmlFor="certification" className="mb-1 block text-sm font-medium text-neutral-700">
            Certification or portfolio (HEART/NSTA, past work photos, etc.)
          </label>
          <input id="certification" name="certification" type="file" accept="image/*,.pdf" className="w-full text-sm" />
        </div>
        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        {state.success ? <p className="text-sm text-emerald-600">Submitted for review.</p> : null}
        <button
          type="submit"
          disabled={isPending}
          className="self-start rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {isPending ? "Submitting…" : "Submit for verification"}
        </button>
      </form>
    </div>
  );
}
