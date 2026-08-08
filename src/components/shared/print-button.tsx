"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-brand-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-700 print:hidden"
    >
      <span className="flex items-center gap-2">
        <Printer className="h-4 w-4" />
        Print / Save as PDF
      </span>
    </button>
  );
}
