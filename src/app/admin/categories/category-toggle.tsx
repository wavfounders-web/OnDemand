"use client";

import { useTransition } from "react";
import { toggleCategoryAction } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
export function CategoryToggle({ categoryId, active }: { categoryId: string; active: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button variant="unstyled" size="unstyled"
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleCategoryAction(categoryId, !active))}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
        active ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-panel-subtle text-ink-soft hover:bg-hairline-strong"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </Button>
  );
}
