"use client";

import { useActionState, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { Check, Sparkles, MapPin, Loader2 } from "lucide-react";
import { parseIntent } from "@/lib/services/intent-parser";
import { nearestParish } from "@/lib/parish-coordinates";
import { createDispatchRequestAction, type RequestActionState } from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const AddressMapPicker = dynamic(
  () => import("@/components/client/address-map-picker").then((mod) => mod.AddressMapPicker),
  { ssr: false, loading: () => <div className="h-64 w-full animate-pulse rounded-lg bg-panel-subtle" /> }
);

interface CategoryOption {
  id: string;
  name: string;
}

interface SavedAddressOption {
  id: string;
  label: string;
  addressLine: string;
  parish: string;
}

interface RequestWizardProps {
  categories: CategoryOption[];
  savedAddresses: SavedAddressOption[];
  defaultParish: string;
  initialDescription?: string;
}

type Availability = "NOW" | "WITHIN_HOUR" | "TODAY" | "TOMORROW" | "SCHEDULE_LATER";
type BudgetTier = "LOWEST" | "RECOMMENDED" | "PREMIUM" | "CUSTOM";

const AVAILABILITY_OPTIONS: { value: Availability; label: string }[] = [
  { value: "NOW", label: "Now" },
  { value: "WITHIN_HOUR", label: "Within 1 hour" },
  { value: "TODAY", label: "Today" },
  { value: "TOMORROW", label: "Tomorrow" },
  { value: "SCHEDULE_LATER", label: "Schedule later" },
];

const BUDGET_OPTIONS: { value: BudgetTier; label: string; hint: string }[] = [
  { value: "LOWEST", label: "Lowest price", hint: "Prioritize the most affordable pro" },
  { value: "RECOMMENDED", label: "Recommended", hint: "Best balance of price and quality" },
  { value: "PREMIUM", label: "Premium", hint: "Prioritize top-rated, experienced pros" },
  { value: "CUSTOM", label: "Custom", hint: "Set your own target price" },
];

const NEW_ADDRESS_VALUE = "__new__";
const GPS_ADDRESS_VALUE = "__gps__";

const initialState: RequestActionState = {};

export function RequestWizard({ categories, savedAddresses, defaultParish, initialDescription }: RequestWizardProps) {
  const [state, formAction, isPending] = useActionState(createDispatchRequestAction, initialState);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [stepError, setStepError] = useState<string | null>(null);

  // Step 1
  const [description, setDescription] = useState(initialDescription ?? "");
  const [categoryId, setCategoryId] = useState("");
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const suggestion = useMemo(() => parseIntent(description), [description]);
  const suggestedCategory = categories.find((category) => category.name === suggestion.categoryName);
  const effectiveCategoryId = categoryId || suggestedCategory?.id || categories[0]?.id || "";

  // Step 2
  const [addressSelection, setAddressSelection] = useState(
    savedAddresses.length > 0 ? savedAddresses[0].id : NEW_ADDRESS_VALUE
  );
  const [addressLine, setAddressLine] = useState(savedAddresses[0]?.addressLine ?? "");
  const [parish, setParish] = useState(savedAddresses[0]?.parish ?? defaultParish);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  // Step 3
  const [availability, setAvailability] = useState<Availability>("NOW");
  const [scheduledDateInput, setScheduledDateInput] = useState("");
  const minScheduledDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 16);
  }, []);

  // Step 4
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("RECOMMENDED");
  const [customBudgetAmount, setCustomBudgetAmount] = useState("");

  const selectedCategory = categories.find((category) => category.id === effectiveCategoryId);

  function handlePhotosChange(event: ChangeEvent<HTMLInputElement>) {
    setPhotoNames(Array.from(event.target.files ?? []).map((file) => file.name));
  }

  function handleAddressSelection(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    setAddressSelection(value);
    if (value === NEW_ADDRESS_VALUE) {
      setAddressLine("");
      setParish(defaultParish);
      return;
    }
    if (value === GPS_ADDRESS_VALUE) return;
    const address = savedAddresses.find((entry) => entry.id === value);
    if (address) {
      setAddressLine(address.addressLine);
      setParish(address.parish);
    }
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationError("Location isn't available in this browser.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleMapPositionChange({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocationError("Couldn't get your location. Choose an address instead.");
        setLocating(false);
      }
    );
  }

  function handleMapPositionChange(next: { lat: number; lng: number }) {
    setCoords(next);
    setParish(nearestParish(next.lat, next.lng));
    setAddressSelection(GPS_ADDRESS_VALUE);
    setAddressLine((current) => (current.trim() ? current : "Pinned location"));
  }

  function goToStep(next: 1 | 2 | 3 | 4 | 5) {
    setStepError(null);

    if (next > step) {
      if (step === 1) {
        if (description.trim().length < 10) {
          setStepError("Add a bit more detail about what you need (10+ characters).");
          return;
        }
        if (!effectiveCategoryId) {
          setStepError("Choose a service category.");
          return;
        }
      }
      if (step === 2 && !addressLine.trim()) {
        setStepError("Enter or choose an address.");
        return;
      }
      if (step === 3 && availability === "SCHEDULE_LATER" && !scheduledDateInput) {
        setStepError("Choose a date and time.");
        return;
      }
      if (step === 4 && budgetTier === "CUSTOM" && !customBudgetAmount) {
        setStepError("Enter your target price.");
        return;
      }
    }

    setStep(next);
  }

  function handleContinue(event: FormEvent) {
    event.preventDefault();
    goToStep((step + 1) as 2 | 3 | 4 | 5);
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <ol className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
        {["Describe", "Location", "Availability", "Budget", "Confirm"].map((label, index) => {
          const stepNumber = (index + 1) as 1 | 2 | 3 | 4 | 5;
          const active = step === stepNumber;
          const done = step > stepNumber;
          return (
            <li key={label} className={`flex items-center gap-1 ${active ? "text-brand-green-600" : done ? "text-brand-green-500" : ""}`}>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold ${
                  active ? "bg-brand-green-600 text-white" : done ? "bg-brand-green-100 text-brand-green-600" : "bg-panel-subtle text-ink-faint"
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : stepNumber}
              </span>
              <span className="hidden sm:inline">{label}</span>
              {index < 4 ? <span className="mx-1 h-px w-3 bg-panel-subtle sm:w-4" /> : null}
            </li>
          );
        })}
      </ol>

      {/* Step 1: Describe */}
      <div className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium text-ink-soft">
            What do you need help with today?
          </label>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            placeholder='e.g. "My AC stopped cooling" or "I need someone to fix a leaking pipe"'
            className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
          />
          {suggestedCategory ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-brand-green-600">
              <Sparkles className="h-3.5 w-3.5" />
              Looks like <span className="font-medium">{suggestedCategory.name}</span>. Confirm below.
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-ink-soft">
            Service category
          </label>
          <select
            id="categoryId"
            name="categoryId"
            value={effectiveCategoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="photos" className="mb-1 block text-sm font-medium text-ink-soft">
            Photos (optional)
          </label>
          <Input
            id="photos"
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handlePhotosChange}
            className="w-full text-sm text-ink-soft"
          />
        </div>

        {stepError ? <p className="text-sm text-red-600">{stepError}</p> : null}
        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={handleContinue}
          className="rounded-lg bg-brand-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700"
        >
          Continue
        </Button>
      </div>

      {/* Step 2: Location */}
      <div className={step === 2 ? "flex flex-col gap-4" : "hidden"}>
        {savedAddresses.length > 0 ? (
          <div>
            <label htmlFor="savedAddress" className="mb-1 block text-sm font-medium text-ink-soft">
              Address
            </label>
            <select
              id="savedAddress"
              value={addressSelection}
              onChange={handleAddressSelection}
              className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
            >
              {savedAddresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.label} · {address.addressLine}
                </option>
              ))}
              <option value={NEW_ADDRESS_VALUE}>Enter a new address…</option>
            </select>
          </div>
        ) : null}

        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="flex items-center justify-center gap-2 rounded-lg border border-hairline-strong px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle disabled:opacity-50"
        >
          {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          {locating ? "Locating…" : "Use my current location"}
        </Button>
        {locationError ? <p className="text-sm text-red-600">{locationError}</p> : null}

        <AddressMapPicker position={coords} defaultParish={parish} onPositionChange={handleMapPositionChange} />

        <div>
          <label htmlFor="addressLine" className="mb-1 block text-sm font-medium text-ink-soft">
            Address details
          </label>
          <Input
            id="addressLine"
            name="addressLine"
            type="text"
            value={addressLine}
            onChange={(event) => setAddressLine(event.target.value)}
            placeholder="Street address"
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
            value={parish}
            onChange={(event) => setParish(event.target.value)}
            className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
          >
            {[
              "KINGSTON", "ST_ANDREW", "ST_CATHERINE", "CLARENDON", "MANCHESTER", "ST_ELIZABETH",
              "WESTMORELAND", "HANOVER", "ST_JAMES", "TRELAWNY", "ST_ANN", "ST_MARY", "PORTLAND", "ST_THOMAS",
            ].map((parishOption) => (
              <option key={parishOption} value={parishOption}>
                {parishOption.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        {coords ? <Input type="hidden" name="latitude" value={coords.lat} /> : null}
        {coords ? <Input type="hidden" name="longitude" value={coords.lng} /> : null}

        {stepError ? <p className="text-sm text-red-600">{stepError}</p> : null}
        <div className="flex gap-3">
          <Button variant="unstyled" size="unstyled" type="button" onClick={() => setStep(1)} className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle">
            Back
          </Button>
          <Button variant="unstyled" size="unstyled" type="button" onClick={handleContinue} className="flex-1 rounded-lg bg-brand-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700">
            Continue
          </Button>
        </div>
      </div>

      {/* Step 3: Availability */}
      <div className={step === 3 ? "flex flex-col gap-4" : "hidden"}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {AVAILABILITY_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`cursor-pointer rounded-lg border px-4 py-3 text-sm font-medium transition ${
                availability === option.value ? "border-brand-green-500 bg-brand-green-100 text-brand-green-700" : "border-hairline-strong text-ink-soft hover:bg-panel-muted"
              }`}
            >
              <Input
                type="radio"
                name="availability"
                value={option.value}
                checked={availability === option.value}
                onChange={() => setAvailability(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>

        {availability === "SCHEDULE_LATER" ? (
          <Input
            type="datetime-local"
            name="scheduledDate"
            value={scheduledDateInput}
            onChange={(event) => setScheduledDateInput(event.target.value)}
            min={minScheduledDate}
            className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
          />
        ) : null}

        {stepError ? <p className="text-sm text-red-600">{stepError}</p> : null}
        <div className="flex gap-3">
          <Button variant="unstyled" size="unstyled" type="button" onClick={() => setStep(2)} className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle">
            Back
          </Button>
          <Button variant="unstyled" size="unstyled" type="button" onClick={handleContinue} className="flex-1 rounded-lg bg-brand-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700">
            Continue
          </Button>
        </div>
      </div>

      {/* Step 4: Budget */}
      <div className={step === 4 ? "flex flex-col gap-4" : "hidden"}>
        <div className="flex flex-col gap-2">
          {BUDGET_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 text-sm transition ${
                budgetTier === option.value ? "border-brand-green-500 bg-brand-green-100" : "border-hairline-strong hover:bg-panel-muted"
              }`}
            >
              <span>
                <span className="font-medium text-ink">{option.label}</span>
                <span className="block text-xs text-ink-faint">{option.hint}</span>
              </span>
              <Input
                type="radio"
                name="budgetTier"
                value={option.value}
                checked={budgetTier === option.value}
                onChange={() => setBudgetTier(option.value)}
              />
            </label>
          ))}
        </div>

        {budgetTier === "CUSTOM" ? (
          <Input
            type="number"
            name="customBudgetAmount"
            value={customBudgetAmount}
            onChange={(event) => setCustomBudgetAmount(event.target.value)}
            placeholder="Target price (J$)"
            min={1}
            className="w-full rounded-lg border border-hairline-strong px-4 py-2.5 text-sm"
          />
        ) : null}

        {stepError ? <p className="text-sm text-red-600">{stepError}</p> : null}
        <div className="flex gap-3">
          <Button variant="unstyled" size="unstyled" type="button" onClick={() => setStep(3)} className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle">
            Back
          </Button>
          <Button variant="unstyled" size="unstyled" type="button" onClick={handleContinue} className="flex-1 rounded-lg bg-brand-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700">
            Continue
          </Button>
        </div>
      </div>

      {/* Step 5: Confirm */}
      <div className={step === 5 ? "flex flex-col gap-4" : "hidden"}>
        <div className="divide-y divide-hairline rounded-xl border border-hairline">
          <ReviewRow label="Service" value={selectedCategory?.name ?? "-"} />
          <ReviewRow label="Details" value={description || "-"} multiline />
          <ReviewRow label="Address" value={addressLine ? `${addressLine}, ${parish.replace(/_/g, " ")}` : "-"} />
          <ReviewRow label="Availability" value={AVAILABILITY_OPTIONS.find((option) => option.value === availability)?.label ?? "-"} />
          <ReviewRow label="Budget" value={BUDGET_OPTIONS.find((option) => option.value === budgetTier)?.label ?? "-"} />
          <ReviewRow label="Photos" value={photoNames.length > 0 ? photoNames.join(", ") : "None attached"} />
        </div>

        <div className="rounded-xl border border-brand-green-100 bg-brand-green-100/40 p-3 text-sm text-ink-soft">
          We&apos;ll match you with the best available pro automatically. No charge until a 20% deposit is due once
          they&apos;re assigned.
        </div>

        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

        <div className="flex gap-3">
          <Button variant="unstyled" size="unstyled" type="button" onClick={() => setStep(4)} className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle">
            Back
          </Button>
          <Button variant="unstyled" size="unstyled"
            type="submit"
            disabled={isPending}
            className="flex-1 rounded-lg bg-brand-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700 disabled:opacity-50"
          >
            {isPending ? "Matching…" : "Find me a pro"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function ReviewRow({ label, value, multiline = false }: { label: string; value: string; multiline?: boolean }) {
  return (
    <div className="p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</p>
      <p className={`mt-0.5 text-sm text-ink ${multiline ? "whitespace-pre-wrap" : ""}`}>{value}</p>
    </div>
  );
}
