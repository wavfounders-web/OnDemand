import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-hairline bg-panel/90 px-6 py-8 backdrop-blur-xl sm:px-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <span className="font-display text-base font-semibold text-brand-ink">OnDemand</span>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-ink">
          <Link href="/privacy" className="hover:text-brand-blue-600">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-brand-blue-600">
            Terms of Service
          </Link>
          <Link href="/refund-policy" className="hover:text-brand-blue-600">
            Refunds
          </Link>
          <Link href="/cookies" className="hover:text-brand-blue-600">
            Cookies
          </Link>
        </nav>
        <span className="text-sm text-ink">Kingston &amp; St. Andrew, Jamaica</span>
      </div>
    </footer>
  );
}
