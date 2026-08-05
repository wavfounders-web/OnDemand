import type { ReactNode } from "react";
import Link from "next/link";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-brand-cream">
      <header className="border-b border-neutral-200 px-6 py-5 sm:px-10">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight text-brand-ink">
          OnDemand
        </Link>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:px-10">{children}</main>
      <footer className="border-t border-neutral-200 px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-500">
          <Link href="/privacy" className="hover:text-brand-blue-600">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-brand-blue-600">
            Terms of Service
          </Link>
          <Link href="/refund-policy" className="hover:text-brand-blue-600">
            Refund &amp; Cancellation Policy
          </Link>
          <Link href="/cookies" className="hover:text-brand-blue-600">
            Cookie Policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
