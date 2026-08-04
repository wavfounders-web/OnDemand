"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction, type FormActionState } from "@/app/client/bookings/[id]/actions";

const initialState: FormActionState = {};

export function LeaveReviewForm({ bookingId }: { bookingId: string }) {
  const [rating, setRating] = useState(5);
  const action = submitReviewAction.bind(null, bookingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (state.success) {
    return (
      <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        Thanks for your review!
      </p>
    );
  }

  return (
    <form action={formAction} className="rounded-xl border border-neutral-200 p-4">
      <p className="mb-2 text-sm font-medium text-neutral-700">Leave a review</p>
      <input type="hidden" name="rating" value={rating} />
      <div className="mb-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value} stars`}
          >
            <Star className={`h-6 w-6 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-neutral-300"}`} />
          </button>
        ))}
      </div>
      <textarea
        name="comment"
        rows={3}
        placeholder="How did it go?"
        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
      />
      {state.error ? <p className="mt-1 text-sm text-red-600">{state.error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="mt-3 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
