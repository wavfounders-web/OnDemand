"use client";

import { useActionState } from "react";
import { addAddressAction, type FormActionState } from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const PARISHES = [
  "KINGSTON",
  "ST_ANDREW",
  "ST_CATHERINE",
  "CLARENDON",
  "MANCHESTER",
  "ST_ELIZABETH",
  "WESTMORELAND",
  "HANOVER",
  "ST_JAMES",
  "TRELAWNY",
  "ST_ANN",
  "ST_MARY",
  "PORTLAND",
  "ST_THOMAS",
];

const initialState: FormActionState = {};

export function AddAddressForm() {
  const [state, formAction, isPending] = useActionState(addAddressAction, initialState);

  return (
    <form action={formAction} className="rounded-2xl border border-hairline bg-panel p-5">
      <h2 className="mb-3 text-sm font-semibold text-ink">Add a new address</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="label" className="mb-1 block text-sm font-medium text-ink-soft">
            Label
          </label>
          <Input
            id="label"
            name="label"
            type="text"
            required
            placeholder="Home, Work, …"
            className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="parish" className="mb-1 block text-sm font-medium text-ink-soft">
            Parish
          </label>
          <select id="parish" name="parish" required className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm">
            {PARISHES.map((parish) => (
              <option key={parish} value={parish}>
                {parish.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="addressLine" className="mb-1 block text-sm font-medium text-ink-soft">
            Address
          </label>
          <Input
            id="addressLine"
            name="addressLine"
            type="text"
            required
            placeholder="Street address"
            className="w-full rounded-lg border border-hairline-strong px-3 py-2 text-sm"
          />
        </div>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
        <Input type="checkbox" name="isPrimary" className="rounded border-hairline-strong" />
        Set as primary address
      </label>
      {state.error ? <p className="mt-2 text-sm text-red-600">{state.error}</p> : null}
      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={isPending}
        className="mt-3 rounded-lg bg-brand-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-green-700 disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Save address"}
      </Button>
    </form>
  );
}
