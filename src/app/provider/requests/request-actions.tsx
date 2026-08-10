"use client";

import { useTransition } from "react";
import { acceptRequestAction, declineRequestAction } from "@/app/provider/actions";

import { Button } from "@/components/ui/button";
export function RequestActions({ bookingId }: { bookingId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-2">
      <Button variant="unstyled" size="unstyled"
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => declineRequestAction(bookingId))}
        className="rounded-lg border border-hairline-strong px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle disabled:opacity-50"
      >
        Decline
      </Button>
      <Button variant="unstyled" size="unstyled"
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => acceptRequestAction(bookingId))}
        className="rounded-lg bg-brand-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-green-700 disabled:opacity-50"
      >
        Accept
      </Button>
    </div>
  );
}
