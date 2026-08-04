"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

interface BrowseFiltersProps {
  categories: { id: string; name: string }[];
}

const PARISHES = [
  "KINGSTON",
  "ST_ANDREW",
  "ST_CATHERINE",
  "CLARENDON",
  "MANCHESTER",
  "ST_ELIZABETH",
  "WESTMORELAND",
  "HANOVER",
  "ST_JAMES",
  "TRELAWNY",
  "ST_ANN",
  "ST_MARY",
  "PORTLAND",
  "ST_THOMAS",
];

export function BrowseFilters({ categories }: BrowseFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <select
        defaultValue={searchParams.get("category") ?? ""}
        onChange={(event) => updateParam("category", event.target.value)}
        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        defaultValue={searchParams.get("parish") ?? ""}
        onChange={(event) => updateParam("parish", event.target.value)}
        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
      >
        <option value="">All parishes</option>
        {PARISHES.map((parish) => (
          <option key={parish} value={parish}>
            {parish.replace("_", " ")}
          </option>
        ))}
      </select>
    </div>
  );
}
