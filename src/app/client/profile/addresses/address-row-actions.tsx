"use client";

import { useTransition } from "react";
import { deleteAddressAction, setPrimaryAddressAction } from "./actions";

export function AddressRowActions({ addressId, isPrimary }: { addressId: string; isPrimary: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 items-center gap-2">
      {!isPrimary ? (
        <button
          type="button"
          disabled={isPending}
          onClick={() => startTransition(() => setPrimaryAddressAction(addressId))}
          className="rounded-lg border border-hairline-strong px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-panel-subtle disabled:opacity-50"
        >
          Set primary
        </button>
      ) : null}
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => deleteAddressAction(addressId))}
        className="rounded-lg border border-hairline-strong px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
