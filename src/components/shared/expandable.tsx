"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
interface ExpandableProps {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function Expandable({ summary, children, defaultOpen = false }: ExpandableProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <Button variant="unstyled" size="unstyled"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-start justify-between gap-3 text-left"
        aria-expanded={open}
      >
        <div className="flex-1">{summary}</div>
        <ChevronDown
          className={`mt-1 h-4 w-4 shrink-0 text-ink-faint transition-transform ${open ? "rotate-180" : ""}`}
        />
      </Button>
      {open ? <div className="mt-4 border-t border-hairline pt-4">{children}</div> : null}
    </div>
  );
}
