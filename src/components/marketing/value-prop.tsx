import type { LucideIcon } from "lucide-react";

interface ValuePropProps {
  icon: LucideIcon;
  title: string;
  copy: string;
}

export function ValueProp({ icon: Icon, title, copy }: ValuePropProps) {
  return (
    <div className="rounded-2xl border border-hairline p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-green-100 text-brand-green-600">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-faint">{copy}</p>
    </div>
  );
}
