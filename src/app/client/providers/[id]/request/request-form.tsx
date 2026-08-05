"use client";

import { useActionState, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, ShieldCheck } from "lucide-react";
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
const MIN_DESCRIPTION_LENGTH = 10;

export function RequestForm({ providerId, services, defaultCategoryId, defaultParish }: RequestFormProps) {
  const action = submitBookingRequestAction.bind(null, providerId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [minDate] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );

  const [step, setStep] = useState<1 | 2>(1);
  const [stepOneError, setStepOneError] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? services[0]?.categoryId ?? "");
  const [scheduledDate, setScheduledDate] = useState("");
  const [description, setDescription] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [parish, setParish] = useState(defaultParish);
  const [photoNames, setPhotoNames] = useState<string[]>([]);

  const selectedService = services.find((service) => service.categoryId === categoryId);

  function handlePhotosChange(event: ChangeEvent<HTMLInputElement>) {
    setPhotoNames(Array.from(event.target.files ?? []).map((file) => file.name));
  }

  function goToReview(event: FormEvent) {
    event.preventDefault();
    if (!scheduledDate) {
      setStepOneError("Choose a preferred date and time.");
      return;
    }
    if (description.trim().length < MIN_DESCRIPTION_LENGTH) {
      setStepOneError("Add a bit more detail about the job (10+ characters).");
      return;
    }
    if (!addressLine.trim()) {
      setStepOneError("Enter the job address.");
      return;
    }
    setStepOneError(null);
    setStep(2);
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <ol className="flex items-center gap-2 text-xs font-medium text-neutral-400">
        <StepBadge number={1} label="Job details" active={step === 1} done={step > 1} />
        <span className="h-px w-6 bg-neutral-200" />
        <StepBadge number={2} label="Review & send" active={step === 2} done={false} />
      </ol>

      {/* Step 1 fields stay mounted (hidden, not unmounted) so the file input keeps its selection across steps. */}
      <div className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
        <div>
          <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-neutral-700">
            Service
          </label>
          <select
            id="categoryId"
            name="categoryId"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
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
            value={scheduledDate}
            onChange={(event) => setScheduledDate(event.target.value)}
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
            value={description}
            onChange={(event) => setDescription(event.target.value)}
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
            value={addressLine}
            onChange={(event) => setAddressLine(event.target.value)}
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
            value={parish}
            onChange={(event) => setParish(event.target.value)}
            required
            className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm"
          >
            {PARISHES.map((parishOption) => (
              <option key={parishOption} value={parishOption}>
                {parishOption.replace("_", " ")}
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
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handlePhotosChange}
            className="w-full text-sm text-neutral-600"
          />
        </div>

        {stepOneError ? <p className="text-sm text-red-600">{stepOneError}</p> : null}

        <button
          type="button"
          onClick={goToReview}
          className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Continue to review
        </button>
      </div>

      {/* Step 2: review, read-only, before the real submit. */}
      <div className={step === 2 ? "flex flex-col gap-4" : "hidden"}>
        <div className="rounded-xl border border-neutral-200 divide-y divide-neutral-100">
          <ReviewRow label="Service" value={selectedService ? `${selectedService.categoryName} — J$${selectedService.price.toLocaleString()}` : "—"} />
          <ReviewRow
            label="Date & time"
            value={scheduledDate ? new Date(scheduledDate).toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" }) : "—"}
          />
          <ReviewRow label="Job details" value={description || "—"} multiline />
          <ReviewRow label="Address" value={addressLine ? `${addressLine}, ${parish.replace("_", " ")}` : "—"} />
          <ReviewRow label="Photos" value={photoNames.length > 0 ? photoNames.join(", ") : "None attached"} />
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-brand-green-100 bg-brand-green-100/40 p-3 text-sm text-brand-blue-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-600" />
          <p>
            No charge yet. You&apos;ll only pay a 20% deposit once{" "}
            <span className="font-medium">{selectedService?.categoryName ?? "the provider"}</span> accepts this
            request.
          </p>
        </div>

        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 rounded-lg bg-brand-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue-700 disabled:opacity-50"
          >
            {isPending ? "Sending request…" : "Send request"}
          </button>
        </div>
      </div>
    </form>
  );
}

function StepBadge({ number, label, active, done }: { number: number; label: string; active: boolean; done: boolean }) {
  return (
    <li className={`flex items-center gap-1.5 ${active ? "text-brand-blue-700" : done ? "text-brand-green-600" : ""}`}>
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
          active
            ? "bg-brand-blue-600 text-white"
            : done
            ? "bg-brand-green-500 text-white"
            : "bg-neutral-100 text-neutral-400"
        }`}
      >
        {done ? <Check className="h-3 w-3" /> : number}
      </span>
      {label}
    </li>
  );
}

function ReviewRow({ label, value, multiline = false }: { label: string; value: string; multiline?: boolean }) {
  return (
    <div className="p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">{label}</p>
      <p className={`mt-0.5 text-sm text-neutral-800 ${multiline ? "whitespace-pre-wrap" : ""}`}>{value}</p>
    </div>
  );
}
