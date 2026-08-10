import Link from "next/link";
import { MagicLinkForm } from "./magic-link-form";
import { demoSignInAction } from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const isDemoModeEnabled = process.env.DEMO_MODE === "true";

const DEMO_ACCOUNTS = [
  { label: "Client demo", email: "client@ondemand.demo", redirectTo: "/client/dashboard" },
  { label: "Provider demo", email: "marcia.plumbing@ondemand.demo", redirectTo: "/provider/dashboard" },
  { label: "Admin demo", email: "admin@ondemand.demo", redirectTo: "/admin/dashboard" },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 block text-center text-lg font-semibold tracking-tight">
          OnDemand
        </Link>
        <div className="rounded-2xl border border-hairline bg-panel p-8 shadow-sm">
          <h1 className="mb-1 text-xl font-semibold text-ink">Sign in</h1>
          <p className="mb-6 text-sm text-ink-faint">
            We&apos;ll email you a secure link. No password needed.
          </p>
          {error ? (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              Could not send the sign-in email. Please try again.
            </p>
          ) : null}
          <MagicLinkForm />
          <p className="mt-6 text-center text-sm text-ink-faint">
            New here?{" "}
            <Link href="/signup" className="font-medium text-brand-blue-600 hover:text-brand-blue-700">
              Create an account
            </Link>
          </p>
        </div>

        {isDemoModeEnabled ? (
          <div className="mt-6 rounded-2xl border border-dashed border-hairline-strong bg-panel-muted p-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-ink-faint">
              Demo mode: instant login
            </p>
            <div className="flex flex-col gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <form key={account.email} action={demoSignInAction}>
                  <Input type="hidden" name="email" value={account.email} />
                  <Input type="hidden" name="redirectTo" value={account.redirectTo} />
                  <Button variant="unstyled" size="unstyled"
                    type="submit"
                    className="w-full rounded-lg border border-hairline-strong bg-panel px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-brand-blue-400 hover:text-brand-blue-700"
                  >
                    {account.label}
                  </Button>
                </form>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
