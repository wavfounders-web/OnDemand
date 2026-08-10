"use client";

import { useActionState } from "react";
import { createCategoryAction, type FormActionState } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const initialState: FormActionState = {};

export function NewCategoryForm() {
  const [state, formAction, isPending] = useActionState(createCategoryAction, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3 rounded-2xl border border-dashed border-hairline-strong bg-panel p-4">
      <div className="flex-1">
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink-soft">
          New category
        </label>
        <Input
          id="name"
          name="name"
          required
          placeholder="e.g. Pool Maintenance"
          className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
        />
      </div>
      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? "Adding…" : "Add category"}
      </Button>
      {state.error ? <p className="w-full text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}
