"use client";

import { useActionState } from "react";
import { updateClientProfileAction, type FormActionState } from "./actions";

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

interface ProfileFormProps {
  defaultName: string;
  defaultPhone: string;
  defaultParish: string;
}

export function ProfileForm({ defaultName, defaultPhone, defaultParish }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(updateClientProfileAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink-soft">
          Full name
        </label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultName}
          required
          className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="phone" className="mb-1 block text-sm font-medium text-ink-soft">
          Phone
        </label>
        <Input
          id="phone"
          name="phone"
          defaultValue={defaultPhone}
          className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="parish" className="mb-1 block text-sm font-medium text-ink-soft">
          Parish
        </label>
        <select
          id="parish"
          name="parish"
          defaultValue={defaultParish}
          className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
        >
          {PARISHES.map((parish) => (
            <option key={parish} value={parish}>
              {parish.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-600">Profile updated.</p> : null}

      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={isPending}
        className="self-start rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
