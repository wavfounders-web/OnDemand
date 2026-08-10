"use client";

import { useActionState } from "react";
import { updatePlatformConfigAction, type FormActionState } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const initialState: FormActionState = {};

interface ConfigFormProps {
  defaults: {
    xpAccountCreation: number;
    xpFirstBooking: number;
    xpCompletedBooking: number;
    xpReview: number;
    xpReferral: number;
    xpReferralBooking: number;
    referralDiscountType: "PERCENTAGE" | "FIXED";
    referralDiscountAmount: number;
    matchParishWeight: number;
    matchRatingWeight: number;
    matchCompletionWeight: number;
    matchCancellationWeight: number;
    matchWorkloadPenaltyPerBooking: number;
    matchWorkloadCap: number;
    matchBudgetWeight: number;
    offerWindowSeconds: number;
  };
}

function NumberField({ id, label, defaultValue, min = 0, max, step }: { id: string; label: string; defaultValue: number; min?: number; max?: number; step?: number }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink-soft">
        {label}
      </label>
      <Input
        id={id}
        name={id}
        type="number"
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
      />
    </div>
  );
}

export function ConfigForm({ defaults }: ConfigFormProps) {
  const [state, formAction, isPending] = useActionState(updatePlatformConfigAction, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-ink">XP amounts</h3>
        <p className="mb-3 text-xs text-ink-faint">How much XP each activity grants a customer.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumberField id="xpAccountCreation" label="Account creation" defaultValue={defaults.xpAccountCreation} />
          <NumberField id="xpFirstBooking" label="First completed booking" defaultValue={defaults.xpFirstBooking} />
          <NumberField id="xpCompletedBooking" label="Completed booking" defaultValue={defaults.xpCompletedBooking} />
          <NumberField id="xpReview" label="Review submitted" defaultValue={defaults.xpReview} />
          <NumberField id="xpReferral" label="Successful referral" defaultValue={defaults.xpReferral} />
          <NumberField id="xpReferralBooking" label="Referral&apos;s first booking" defaultValue={defaults.xpReferralBooking} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink">Referral discount</h3>
        <p className="mb-3 text-xs text-ink-faint">Applied to a referred customer&apos;s first completed booking.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="referralDiscountType" className="mb-1 block text-xs font-medium text-ink-soft">
              Type
            </label>
            <select
              id="referralDiscountType"
              name="referralDiscountType"
              defaultValue={defaults.referralDiscountType}
              className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
            >
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED">Fixed (J$)</option>
            </select>
          </div>
          <NumberField id="referralDiscountAmount" label="Amount" defaultValue={defaults.referralDiscountAmount} step={0.01} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink">Matching weights</h3>
        <p className="mb-3 text-xs text-ink-faint">
          How heavily each factor influences which provider a request is offered to first.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumberField id="matchParishWeight" label="Same parish" defaultValue={defaults.matchParishWeight} />
          <NumberField id="matchRatingWeight" label="Rating" defaultValue={defaults.matchRatingWeight} />
          <NumberField id="matchCompletionWeight" label="Completion rate" defaultValue={defaults.matchCompletionWeight} />
          <NumberField id="matchCancellationWeight" label="Cancellation penalty" defaultValue={defaults.matchCancellationWeight} />
          <NumberField id="matchWorkloadPenaltyPerBooking" label="Workload penalty (per job)" defaultValue={defaults.matchWorkloadPenaltyPerBooking} />
          <NumberField id="matchWorkloadCap" label="Workload penalty cap" defaultValue={defaults.matchWorkloadCap} />
          <NumberField id="matchBudgetWeight" label="Budget fit" defaultValue={defaults.matchBudgetWeight} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink">Dispatch</h3>
        <p className="mb-3 text-xs text-ink-faint">How long a provider has to respond before the offer moves to the next candidate.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumberField id="offerWindowSeconds" label="Offer window (seconds)" defaultValue={defaults.offerWindowSeconds} min={15} max={3600} />
        </div>
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-600">Saved.</p> : null}

      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700 disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
