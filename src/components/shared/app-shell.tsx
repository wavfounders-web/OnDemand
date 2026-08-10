"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowLeftRight } from "lucide-react";
import { SignOutButton } from "./sign-out-button";
import { Avatar } from "./avatar";

import { Button } from "@/components/ui/button";
export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  badge?: number;
}

interface RoleSwitch {
  label: string;
  href: string;
}

interface AppShellProps {
  role: "Client" | "Provider" | "Admin";
  navItems: NavItem[];
  userName: string;
  userPhotoUrl?: string | null;
  roleSwitch?: RoleSwitch;
  children: ReactNode;
}

/** What the user sees, distinct from the internal role value used for gating/logic. */
const ROLE_DISPLAY_LABEL: Record<AppShellProps["role"], string> = {
  Client: "Client App",
  Provider: "Professional App",
  Admin: "Operations Platform",
};

export function AppShell({ role, navItems, userName, userPhotoUrl, roleSwitch, children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="h-1 w-full bg-gradient-to-r from-brand-blue-500 via-brand-blue-400 to-brand-green-500" />
      <div className="px-6 py-6">
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight text-brand-blue-600"
        >
          OnDemand
        </Link>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-green-100 px-3 py-1 text-xs font-semibold text-brand-green-600">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-green-600" />
          {ROLE_DISPLAY_LABEL[role]}
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-brand-green-100 text-brand-green-600"
                  : "text-ink-soft hover:bg-brand-blue-50 hover:text-ink"
              }`}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-semibold text-white">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-hairline/70 px-3 py-4">
        {roleSwitch ? (
          <Link
            href={roleSwitch.href}
            className="mb-2 flex items-center gap-3 rounded-lg border border-brand-blue-100 bg-brand-blue-50 px-3 py-2.5 text-sm font-medium text-brand-blue-700 transition hover:border-brand-blue-400 hover:bg-brand-blue-100"
          >
            <ArrowLeftRight className="h-4 w-4" />
            {roleSwitch.label}
          </Link>
        ) : null}
        <div className="flex items-center gap-2.5 px-3 py-1">
          <Avatar src={userPhotoUrl} name={userName} size={28} />
          <p className="truncate text-xs text-ink-faint">{userName}</p>
        </div>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-1">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-panel focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-lg"
      >
        Skip to content
      </a>
      <aside className="hidden w-64 shrink-0 border-r border-hairline/70 bg-panel/85 backdrop-blur-xl md:block">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[1100] md:hidden">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 w-64 bg-panel/95 shadow-xl backdrop-blur-xl">
            <Button variant="unstyled" size="unstyled"
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-ink-faint hover:bg-panel-subtle hover:text-ink-soft"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </Button>
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col border-b border-hairline/70 bg-panel/85 backdrop-blur-xl md:hidden">
          <div className="h-1 w-full bg-gradient-to-r from-brand-blue-500 via-brand-blue-400 to-brand-green-500" />
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-display text-lg font-semibold tracking-tight text-brand-blue-600">
              OnDemand
            </span>
            <Button variant="unstyled" size="unstyled"
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-ink-soft hover:bg-panel-subtle"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </header>
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
