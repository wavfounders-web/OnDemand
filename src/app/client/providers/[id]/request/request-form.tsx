"use client";

import { useActionState, useState } from "react";
import { submitBookingRequestAction, type RequestActionState } from "./actions";

interface RequestFormProps {
  providerId: string;
  services: { categoryId: string; categoryName: string; price: number }[];
  defaultCategoryId?: string;
  defaultParish: string;
}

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

const initialState: RequestActionState = {};

export function RequestForm({ providerId, services, defaultCategoryId, defaultParish }: RequestFormProps) {
  const action = submitBookingRequestAction.bind(null, providerId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [minDate] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-neutral-700">
          Service
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={defaultCategoryId}
          required
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        >
          {services.map((service) => (
            <option key={service.categoryId} value={service.categoryId}>
              {service.categoryName} — J${service.price.toLocaleString()}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="scheduledDate" className="mb-1 block text-sm font-medium text-neutral-700">
          Preferred date &amp; time
        </label>
        <input
          id="scheduledDate"
          name="scheduledDate"
          type="datetime-local"
          min={minDate}
          required
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-neutral-700">
          Describe the job
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          placeholder="What needs to be done? Any relevant details help the provider prepare."
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="addressLine" className="mb-1 block text-sm font-medium text-neutral-700">
          Job address
        </label>
        <input
          id="addressLine"
          name="addressLine"
          type="text"
          required
          placeholder="Street address"
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        />
        <p className="mt-1 text-xs text-neutral-400">
          Only shared with the provider once they accept your request.
        </p>
      </div>

      <div>
        <label htmlFor="parish" className="mb-1 block text-sm font-medium text-neutral-700">
          Parish
        </label>
        <select
          id="parish"
          name="parish"
          defaultValue={defaultParish}
          required
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        >
          {PARISHES.map((parish) => (
            <option key={parish} value={parish}>
              {parish.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="photos" className="mb-1 block text-sm font-medium text-neutral-700">
          Photos (optional)
        </label>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/*"
          multiple
          className="w-full text-sm text-neutral-600"
        />
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-brand-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue-700 disabled:opacity-50"
      >
        {isPending ? "Sending request…" : "Send request"}
      </button>
    </form>
  );
}
