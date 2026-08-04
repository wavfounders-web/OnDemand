"use client";

import { useTransition } from "react";
import { toggleSuspensionAction } from "@/app/admin/actions";

export function SuspendToggle({ providerId, suspended }: { providerId: string; suspended: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleSuspensionAction(providerId, !suspended))}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
        suspended ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
      }`}
    >
      {suspended ? "Suspended — reinstate" : "Suspend"}
    </button>
  );
}
