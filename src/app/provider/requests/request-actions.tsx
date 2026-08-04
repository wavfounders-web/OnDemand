"use client";

import { useTransition } from "react";
import { acceptRequestAction, declineRequestAction } from "@/app/provider/actions";

export function RequestActions({ bookingId }: { bookingId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-2">
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => declineRequestAction(bookingId))}
        className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50"
      >
        Decline
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => acceptRequestAction(bookingId))}
        className="rounded-lg bg-brand-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-blue-700 disabled:opacity-50"
      >
        Accept
      </button>
    </div>
  );
}
