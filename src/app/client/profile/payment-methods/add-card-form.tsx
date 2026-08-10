"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { createSetupIntentAction } from "./actions";

import { Button } from "@/components/ui/button";
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise: Promise<Stripe | null> | null = publishableKey ? loadStripe(publishableKey) : null;

export function AddCardForm() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    createSetupIntentAction().then((result) => {
      if ("error" in result) setError(result.error);
      else setClientSecret(result.clientSecret);
    });
  }, []);

  if (!publishableKey || !stripePromise) {
    return (
      <p className="rounded-xl border border-dashed border-hairline-strong bg-panel-muted p-4 text-sm text-ink-faint">
        Card setup isn&apos;t configured yet. Add <code className="text-xs">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> to
        your environment to enable saving cards.
      </p>
    );
  }

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!clientSecret) return <p className="text-sm text-ink-faint">Loading card form…</p>;

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <CardForm />
    </Elements>
  );
}

function CardForm() {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;

    setIsSubmitting(true);
    setError(null);

    const { error: confirmError } = await stripe.confirmSetup({
      elements,
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Could not save card.");
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <PaymentElement options={{ layout: "tabs" }} />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button variant="unstyled" size="unstyled"
        type="submit"
        disabled={!stripe || isSubmitting}
        className="rounded-lg bg-brand-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-green-700 disabled:opacity-50"
      >
        {isSubmitting ? "Saving…" : "Save card"}
      </Button>
    </form>
  );
}
