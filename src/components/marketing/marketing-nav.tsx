"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { dashboardPathFor } from "@/lib/dashboard-path";

export function MarketingNav() {
  const { data: session, status } = useSession();
  const dashboardHref = session?.user ? dashboardPathFor(session.user) : null;

  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 sm:px-10">
      <Link href="/" className="font-display text-xl font-semibold tracking-tight text-white">
        OnDemand
      </Link>
      <div className="flex items-center gap-3 sm:gap-6">
        <Link href="/services" className="hidden text-sm font-medium text-white/85 transition hover:text-white sm:inline">
          Services
        </Link>
        <Link href="/become-a-provider" className="hidden text-sm font-medium text-white/85 transition hover:text-white sm:inline">
          Become a Provider
        </Link>
        {status === "loading" ? null : dashboardHref ? (
          <Link
            href={dashboardHref}
            className="rounded-full bg-brand-green-500 px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-brand-green-400 sm:px-5"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link
              href="/login"
              className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 sm:px-5"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-brand-green-500 px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-brand-green-400 sm:px-5"
            >
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
