"use client";

import { useActionState, useState, useTransition } from "react";
import { Camera } from "lucide-react";
import { updateJobStatusAction, completeJobWithPhotosAction, type FormActionState } from "@/app/provider/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const NEXT_STEP: Record<string, { status: "ON_THE_WAY" | "IN_PROGRESS" | "COMPLETED"; label: string } | undefined> = {
  CONFIRMED: { status: "ON_THE_WAY", label: "Mark as On the Way" },
  ON_THE_WAY: { status: "IN_PROGRESS", label: "Mark as In Progress" },
  IN_PROGRESS: { status: "COMPLETED", label: "Mark as Completed" },
};

const initialState: FormActionState = {};

export function JobStatusActions({ bookingId, status }: { bookingId: string; status: string }) {
  const [isPending, startTransition] = useTransition();
  const [photosOpen, setPhotosOpen] = useState(false);
  const completeAction = completeJobWithPhotosAction.bind(null, bookingId);
  const [completeState, completeFormAction, completePending] = useActionState(completeAction, initialState);

  const next = NEXT_STEP[status];
  if (!next) return null;

  if (next.status !== "COMPLETED") {
    return (
      <Button variant="unstyled" size="unstyled"
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => updateJobStatusAction(bookingId, next.status))}
        className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700 disabled:opacity-50"
      >
        {isPending ? "Updating…" : next.label}
      </Button>
    );
  }

  if (completeState.success) {
    return <p className="text-sm font-medium text-brand-green-600">Marked as completed.</p>;
  }

  if (!photosOpen) {
    return (
      <Button variant="unstyled" size="unstyled"
        type="button"
        onClick={() => setPhotosOpen(true)}
        className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700"
      >
        {next.label}
      </Button>
    );
  }

  return (
    <form action={completeFormAction} className="rounded-xl border border-hairline bg-panel-muted p-4">
      <label htmlFor="afterPhotos" className="mb-1 flex items-center gap-1.5 text-sm font-medium text-ink-soft">
        <Camera className="h-4 w-4" />
        Photos of the finished job
      </label>
      <Input
        id="afterPhotos"
        name="afterPhotos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        required
        className="w-full text-sm"
      />
      {completeState.error ? <p className="mt-1 text-sm text-red-600">{completeState.error}</p> : null}
      <div className="mt-3 flex gap-2">
        <Button variant="unstyled" size="unstyled"
          type="submit"
          disabled={completePending}
          className="rounded-lg bg-brand-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-green-700 disabled:opacity-50"
        >
          {completePending ? "Submitting…" : "Confirm completion"}
        </Button>
        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={() => setPhotosOpen(false)}
          className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft hover:bg-panel-subtle"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
