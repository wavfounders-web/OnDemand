import { ShieldCheck } from "lucide-react";

export function VerifiedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-brand-green-100 px-2 py-0.5 text-[11px] font-medium text-brand-green-600 ${className}`}
    >
      <ShieldCheck className="h-3 w-3" />
      Verified
    </span>
  );
}
