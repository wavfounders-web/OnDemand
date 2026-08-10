import Link from "next/link";
import { SignupWizard } from "./signup-wizard";

export default function SignupPage() {
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 block text-center text-lg font-semibold tracking-tight">
          OnDemand
        </Link>
        <div className="rounded-2xl border border-hairline bg-panel p-8 shadow-sm">
          <SignupWizard googleEnabled={googleEnabled} />
        </div>
      </div>
    </main>
  );
}
