"use client";

import { useTransition } from "react";
import { toggleSuspensionAction } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
export function SuspendToggle({ providerId, suspended }: { providerId: string; suspended: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button variant="unstyled" size="unstyled"
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleSuspensionAction(providerId, !suspended))}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
        suspended ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-panel-subtle text-ink-soft hover:bg-panel-subtle"
      }`}
    >
      {suspended ? "Suspended: reinstate" : "Suspend"}
    </Button>
  );
}
