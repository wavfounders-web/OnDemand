"use client";

import { useTransition } from "react";
import { setDefaultPaymentMethodAction, removePaymentMethodAction } from "./actions";

export function CardRowActions({ paymentMethodId, isDefault }: { paymentMethodId: string; isDefault: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 items-center gap-2">
      {!isDefault ? (
        <button
          type="button"
          disabled={isPending}
          onClick={() => startTransition(() => setDefaultPaymentMethodAction(paymentMethodId))}
          className="rounded-lg border border-hairline-strong px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-panel-subtle disabled:opacity-50"
        >
          Set default
        </button>
      ) : null}
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => removePaymentMethodAction(paymentMethodId))}
        className="rounded-lg border border-hairline-strong px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
      >
        Remove
      </button>
    </div>
  );
}
