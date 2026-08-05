"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowLeftRight } from "lucide-react";
import { SignOutButton } from "./sign-out-button";
import { Avatar } from "./avatar";

export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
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

export function AppShell({ role, navItems, userName, userPhotoUrl, roleSwitch, children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          OnDemand
        </Link>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-blue-50 px-3 py-1 text-xs font-semibold text-brand-blue-700">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-blue-600" />
          Viewing as {role}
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
                  ? "bg-brand-blue-50 text-brand-blue-700"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-neutral-200 px-3 py-4">
        {roleSwitch ? (
          <Link
            href={roleSwitch.href}
            className="mb-2 flex items-center gap-3 rounded-lg border border-brand-blue-100 bg-brand-blue-50 px-3 py-2.5 text-sm font-medium text-brand-blue-700 transition hover:border-brand-blue-200 hover:bg-brand-blue-100"
          >
            <ArrowLeftRight className="h-4 w-4" />
            {roleSwitch.label}
          </Link>
        ) : null}
        <div className="flex items-center gap-2.5 px-3 py-1">
          <Avatar src={userPhotoUrl} name={userName} size={28} />
          <p className="truncate text-xs text-neutral-500">{userName}</p>
        </div>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-1">
      <aside className="hidden w-64 shrink-0 border-r border-neutral-200 bg-white md:block">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 md:hidden">
          <span className="text-lg font-semibold tracking-tight">OnDemand</span>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>
        <main className="flex-1 bg-neutral-50 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
