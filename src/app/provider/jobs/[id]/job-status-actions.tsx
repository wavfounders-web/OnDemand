"use client";

import { useTransition } from "react";
import { updateJobStatusAction } from "@/app/provider/actions";

const NEXT_STEP: Record<string, { status: "ON_THE_WAY" | "IN_PROGRESS" | "COMPLETED"; label: string } | undefined> = {
  CONFIRMED: { status: "ON_THE_WAY", label: "Mark as On the Way" },
  ON_THE_WAY: { status: "IN_PROGRESS", label: "Mark as In Progress" },
  IN_PROGRESS: { status: "COMPLETED", label: "Mark as Completed" },
};

export function JobStatusActions({ bookingId, status }: { bookingId: string; status: string }) {
  const [isPending, startTransition] = useTransition();
  const next = NEXT_STEP[status];
  if (!next) return null;

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => updateJobStatusAction(bookingId, next.status))}
      className="rounded-lg bg-brand-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue-700 disabled:opacity-50"
    >
      {isPending ? "Updating…" : next.label}
    </button>
  );
}
