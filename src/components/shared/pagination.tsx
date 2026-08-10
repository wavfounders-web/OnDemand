import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  makeHref: (page: number) => string;
}

export function Pagination({ page, totalPages, makeHref }: PaginationProps) {
  if (totalPages <= 1) return null;

  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-ink-faint">
      <p>
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <PaginationLink href={makeHref(page - 1)} disabled={prevDisabled} label="Previous">
          <ChevronLeft className="h-4 w-4" />
        </PaginationLink>
        <PaginationLink href={makeHref(page + 1)} disabled={nextDisabled} label="Next">
          <ChevronRight className="h-4 w-4" />
        </PaginationLink>
      </div>
    </div>
  );
}

function PaginationLink({
  href,
  disabled,
  label,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  children: ReactNode;
}) {
  const className =
    "flex h-10 w-10 items-center justify-center rounded-lg border border-hairline transition " +
    (disabled ? "pointer-events-none text-ink-faint" : "text-ink-soft hover:border-brand-green-400 hover:text-brand-green-600");

  if (disabled) {
    return (
      <span className={className} aria-hidden>
        {children}
      </span>
    );
  }

  return (
    <Link href={href} aria-label={label} className={className}>
      {children}
    </Link>
  );
}
