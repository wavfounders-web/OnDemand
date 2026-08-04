import Link from "next/link";

export default function VerifyRequestPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm text-center">
        <Link href="/" className="mb-8 block text-lg font-semibold tracking-tight">
          OnDemand
        </Link>
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-xl font-semibold text-neutral-900">Check your email</h1>
          <p className="text-sm text-neutral-500">
            We sent you a sign-in link. Click it on this device to continue.
          </p>
        </div>
      </div>
    </main>
  );
}
