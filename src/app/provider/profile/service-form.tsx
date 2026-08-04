"use client";

import { useActionState, useTransition } from "react";
import { X } from "lucide-react";
import { upsertProviderServiceAction, removeProviderServiceAction, type FormActionState } from "./actions";

interface ExistingService {
  categoryId: string;
  categoryName: string;
  price: number;
  description: string | null;
}

const initialState: FormActionState = {};

export function ServiceForm({
  categories,
  existingServices,
}: {
  categories: { id: string; name: string }[];
  existingServices: ExistingService[];
}) {
  const [state, formAction, isPending] = useActionState(upsertProviderServiceAction, initialState);
  const [isRemoving, startRemoveTransition] = useTransition();

  return (
    <div className="space-y-4">
      {existingServices.length > 0 ? (
        <div className="space-y-2">
          {existingServices.map((service) => (
            <div
              key={service.categoryId}
              className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3"
            >
              <div>
                <p className="font-medium text-neutral-900">{service.categoryName}</p>
                <p className="text-sm text-neutral-500">J${service.price.toLocaleString()}</p>
              </div>
              <button
                type="button"
                disabled={isRemoving}
                onClick={() => startRemoveTransition(() => removeProviderServiceAction(service.categoryId))}
                className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-red-600"
                aria-label={`Remove ${service.categoryName}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-3 rounded-xl border border-dashed border-neutral-300 p-4">
        <p className="text-sm font-medium text-neutral-700">Add or update a service</p>
        <select name="categoryId" required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm">
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input
          name="price"
          type="number"
          min="1"
          step="1"
          required
          placeholder="Price (J$)"
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        />
        <input
          name="description"
          type="text"
          placeholder="Short description (optional)"
          className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
        />
        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        <button
          type="submit"
          disabled={isPending}
          className="self-start rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {isPending ? "Saving…" : "Save service"}
        </button>
      </form>
    </div>
  );
}
