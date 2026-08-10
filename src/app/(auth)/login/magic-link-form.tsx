"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requestMagicLinkAction, type LoginActionState } from "./actions";

const initialState: LoginActionState = {};

export function MagicLinkForm() {
  const [state, formAction, isPending] = useActionState(requestMagicLinkAction, initialState);

  if (state.success) {
    return (
      <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        Check your email for a sign-in link. It expires in 24 hours.
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-sm font-medium text-ink-soft">
        Email address
      </label>
      <Input
        id="email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm focus:border-brand-blue-600"
      />
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Sending…" : "Send sign-in link"}
      </Button>
    </form>
  );
}
