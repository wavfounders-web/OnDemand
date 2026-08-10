"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signUpAction, googleSignUpAction, type SignUpActionState } from "./actions";

const initialState: SignUpActionState = {};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.02c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.27a12 12 0 0 0 0 10.75l4-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.27 6.63l4 3.1c.95-2.85 3.6-4.98 6.73-4.98z"
      />
    </svg>
  );
}

function StepIndicator({ step }: { step: 1 | 2 }) {
  return (
    <div className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-faint">
      <span className={`flex h-5 w-5 items-center justify-center rounded-full ${step >= 1 ? "bg-brand-blue-600 text-white" : "bg-panel-subtle"}`}>
        1
      </span>
      <span className={`h-px w-6 ${step >= 2 ? "bg-brand-blue-600" : "bg-hairline-strong"}`} />
      <span className={`flex h-5 w-5 items-center justify-center rounded-full ${step >= 2 ? "bg-brand-blue-600 text-white" : "bg-panel-subtle"}`}>
        2
      </span>
      <span className="ml-1">{step === 1 ? "Choose a method" : "Your details"}</span>
    </div>
  );
}

export function SignupWizard({ googleEnabled }: { googleEnabled: boolean }) {
  const [step, setStep] = useState<"choose" | "email">("choose");
  const [state, formAction, isPending] = useActionState(signUpAction, initialState);

  if (step === "choose") {
    return (
      <div>
        <StepIndicator step={1} />
        <h1 className="mb-1 text-xl font-semibold text-ink">Create your account</h1>
        <p className="mb-6 text-sm text-ink-faint">Choose how you&apos;d like to sign up.</p>

        <div className="flex flex-col gap-3">
          {googleEnabled ? (
            <form action={googleSignUpAction}>
              <Button
                type="submit"
                variant="outline"
                className="flex w-full items-center justify-center gap-2"
              >
                <GoogleIcon />
                Continue with Google
              </Button>
            </form>
          ) : null}

          <Button
            type="button"
            variant="outline"
            className="flex w-full items-center justify-center gap-2"
            onClick={() => setStep("email")}
          >
            <Mail className="h-4 w-4" />
            Continue with email
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-ink-faint">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand-blue-600 hover:text-brand-blue-700">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <StepIndicator step={2} />
      <button
        type="button"
        onClick={() => setStep("choose")}
        className="mb-4 flex items-center gap-1 text-sm text-ink-faint hover:text-ink-soft"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <h1 className="mb-1 text-xl font-semibold text-ink">Create your account</h1>
      <p className="mb-6 text-sm text-ink-faint">Set up your email and password.</p>

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium text-ink-soft">
            Full name
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            required
            placeholder="Jane Brown"
            className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm focus:border-brand-blue-600"
          />
          {state.fieldErrors?.name ? <p className="text-xs text-red-600">{state.fieldErrors.name}</p> : null}
        </div>

        <div className="flex flex-col gap-1.5">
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
          {state.fieldErrors?.email ? <p className="text-xs text-red-600">{state.fieldErrors.email}</p> : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-ink-soft">
            Password
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            placeholder="At least 8 characters"
            className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm focus:border-brand-blue-600"
          />
          {state.fieldErrors?.password ? (
            <p className="text-xs text-red-600">{state.fieldErrors.password}</p>
          ) : (
            <p className="text-xs text-ink-faint">Use 8+ characters with upper, lower, and a number.</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-ink-soft">
            Confirm password
          </label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            placeholder="Re-enter your password"
            className="rounded-lg border border-hairline-strong px-4 py-2.5 text-sm focus:border-brand-blue-600"
          />
          {state.fieldErrors?.confirmPassword ? (
            <p className="text-xs text-red-600">{state.fieldErrors.confirmPassword}</p>
          ) : null}
        </div>

        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-faint">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-blue-600 hover:text-brand-blue-700">
          Sign in
        </Link>
      </p>
    </div>
  );
}
