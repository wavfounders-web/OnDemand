import type { ReactNode } from "react";

interface PageHeaderProps {
  pretitle: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  accent?: "blue" | "green";
}

const ACCENT_CLASSES: Record<"blue" | "green", string> = {
  blue: "text-brand-blue-600",
  green: "text-brand-green-600",
};

export function PageHeader({ pretitle, title, description, actions, accent = "green" }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className={`text-xs font-semibold uppercase tracking-wide ${ACCENT_CLASSES[accent]}`}>{pretitle}</p>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-ink-faint">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
