"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
interface ErrorStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface ErrorStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Short, shareable reference (Next's own error.digest when available, or a locally
   *  generated one) — lets a user report something concrete without seeing a stack trace. */
  reference?: string;
  actions?: ErrorStateAction[];
}

export function ErrorState({ icon: Icon, title, description, reference, actions }: ErrorStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-panel-subtle text-ink-faint">
        <Icon className="h-6 w-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold text-ink">{title}</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-faint">{description}</p>
      {reference ? <p className="mt-3 font-mono text-xs text-ink-faint">Reference: {reference}</p> : null}
      {actions && actions.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actions.map((action) =>
            action.href ? (
              <Link
                key={action.label}
                href={action.href}
                className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700"
              >
                {action.label}
              </Link>
            ) : (
              <Button variant="unstyled" size="unstyled"
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="rounded-lg border border-hairline-strong px-5 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-panel-subtle"
              >
                {action.label}
              </Button>
            )
          )}
        </div>
      ) : null}
    </div>
  );
}
