"use client";

import { useActionState } from "react";
import { submitVerificationDocumentsAction, type FormActionState } from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const initialState: FormActionState = {};

const STATUS_COPY: Record<string, { label: string; tone: string }> = {
  PENDING: { label: "Awaiting review", tone: "bg-amber-100 text-amber-700" },
  APPROVED: { label: "Verified", tone: "bg-emerald-100 text-emerald-700" },
  REJECTED: { label: "Rejected: resubmit below", tone: "bg-red-100 text-red-700" },
};

interface VerificationFormProps {
  status: string;
  defaultDateOfBirth?: string;
  defaultTrn?: string;
  defaultBankName?: string;
  defaultBankAccountHolderName?: string;
}

export function VerificationForm({
  status,
  defaultDateOfBirth,
  defaultTrn,
  defaultBankName,
  defaultBankAccountHolderName,
}: VerificationFormProps) {
  const [state, formAction, isPending] = useActionState(submitVerificationDocumentsAction, initialState);
  const statusCopy = STATUS_COPY[status];

  return (
    <div className="space-y-5">
      {statusCopy ? (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${statusCopy.tone}`}>
          {statusCopy.label}
        </span>
      ) : null}

      <form action={formAction} className="flex flex-col gap-6">
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Personal details</h3>
          <div>
            <label htmlFor="dateOfBirth" className="mb-1 block text-sm font-medium text-ink-soft">
              Date of birth (you must be 18+)
            </label>
            <Input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              required
              defaultValue={defaultDateOfBirth}
              className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="trn" className="mb-1 block text-sm font-medium text-ink-soft">
              TRN (Tax Registration Number)
            </label>
            <Input
              id="trn"
              name="trn"
              type="text"
              required
              placeholder="123-456-789"
              defaultValue={defaultTrn}
              className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Documents</h3>
          <div>
            <label htmlFor="idDocument" className="mb-1 block text-sm font-medium text-ink-soft">
              Government-issued ID
            </label>
            <Input id="idDocument" name="idDocument" type="file" accept="image/*,.pdf" required className="w-full text-sm" />
          </div>
          <div>
            <label htmlFor="proofOfAddress" className="mb-1 block text-sm font-medium text-ink-soft">
              Proof of address (utility bill or bank statement, max 3 months old)
            </label>
            <Input id="proofOfAddress" name="proofOfAddress" type="file" accept="image/*,.pdf" className="w-full text-sm" />
          </div>
          <div>
            <label htmlFor="policeRecord" className="mb-1 block text-sm font-medium text-ink-soft">
              Police record / Certificate of Character
            </label>
            <Input id="policeRecord" name="policeRecord" type="file" accept="image/*,.pdf" required className="w-full text-sm" />
          </div>
          <div>
            <label htmlFor="certification" className="mb-1 block text-sm font-medium text-ink-soft">
              Certification or portfolio (HEART/NSTA, past work photos, etc.)
            </label>
            <Input id="certification" name="certification" type="file" accept="image/*,.pdf" className="w-full text-sm" />
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Payout bank account</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="bankName" className="mb-1 block text-sm font-medium text-ink-soft">
                Bank name
              </label>
              <Input
                id="bankName"
                name="bankName"
                type="text"
                required
                defaultValue={defaultBankName}
                className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bankAccountHolderName" className="mb-1 block text-sm font-medium text-ink-soft">
                Account holder name
              </label>
              <Input
                id="bankAccountHolderName"
                name="bankAccountHolderName"
                type="text"
                required
                defaultValue={defaultBankAccountHolderName}
                className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bankAccountNumber" className="mb-1 block text-sm font-medium text-ink-soft">
                Account number
              </label>
              <Input
                id="bankAccountNumber"
                name="bankAccountNumber"
                type="text"
                required
                className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-ink-faint">Used for your weekly payouts. Never shown in full after saving.</p>
            </div>
          </div>
        </div>

        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        {state.success ? <p className="text-sm text-emerald-600">Submitted for review.</p> : null}
        <Button variant="unstyled" size="unstyled"
          type="submit"
          disabled={isPending}
          className="self-start rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {isPending ? "Submitting…" : "Submit for verification"}
        </Button>
      </form>
    </div>
  );
}
