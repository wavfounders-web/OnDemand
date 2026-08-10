"use client";

import { useActionState } from "react";
import { updateProviderBioAction, type FormActionState } from "./actions";

import { Button } from "@/components/ui/button";
const initialState: FormActionState = {};

export function BioForm({ defaultBio }: { defaultBio: string }) {
  const [state, formAction, isPending] = useActionState(updateProviderBioAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="bio" className="text-sm font-medium text-ink-soft">
        Bio
      </label>
      <textarea
        id="bio"
        name="bio"
        rows={3}
        defaultValue={defaultBio}
        placeholder="Tell clients about your experience…"
        className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
      />
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-600">Saved.</p> : null}
      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={isPending}
        className="self-start rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Save bio"}
      </Button>
    </form>
  );
}
