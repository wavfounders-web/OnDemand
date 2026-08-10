"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

interface StatusFilterProps {
  options: { value: string; label: string }[];
}

export function StatusFilter({ options }: StatusFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("status") ?? "";

  return (
    <select
      value={current}
      onChange={(event) => {
        const params = new URLSearchParams(searchParams.toString());
        if (event.target.value) {
          params.set("status", event.target.value);
        } else {
          params.delete("status");
        }
        params.delete("page");
        router.push(`${pathname}?${params.toString()}`);
      }}
      className="rounded-lg border border-hairline bg-panel px-3 py-2 text-sm text-ink-soft focus:border-brand-green-400 focus:outline-none focus:ring-1 focus:ring-brand-green-400"
    >
      <option value="">All statuses</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
