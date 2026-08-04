import Link from "next/link";

export function MarketingNav({ dashboardHref }: { dashboardHref: string | null }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 sm:px-10">
      <span className="font-display text-xl font-semibold tracking-tight text-white">
        OnDemand
      </span>
      <Link
        href={dashboardHref ?? "/login"}
        className="rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20"
      >
        {dashboardHref ? "Go to Dashboard" : "Sign in"}
      </Link>
    </header>
  );
}
