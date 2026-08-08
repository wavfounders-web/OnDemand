import Link from "next/link";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { Sparkline } from "./sparkline";

interface StatCardProps {
  label: string;
  value: string | number;
  href: string;
  icon: LucideIcon;
  deltaPct?: number | null;
  context?: string;
  sparklineData?: number[];
}

export function StatCard({ label, value, href, icon: Icon, deltaPct, context, sparklineData }: StatCardProps) {
  const trendPositive = deltaPct != null && deltaPct >= 0;

  return (
    <Link
      href={href}
      className="flex flex-col justify-between rounded-2xl border border-hairline bg-panel p-5 transition hover:border-brand-green-400"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <p className="text-2xl font-semibold text-ink">{value}</p>
            {deltaPct != null ? (
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium ${
                  trendPositive ? "bg-brand-green-100 text-brand-green-600" : "bg-red-100 text-red-600"
                }`}
              >
                {trendPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {Math.abs(deltaPct)}%
              </span>
            ) : null}
          </div>
        </div>
        <Icon className="h-5 w-5 shrink-0 text-brand-green-600" />
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        {context ? <p className="text-xs text-ink-faint">{context}</p> : <span />}
        {sparklineData ? <Sparkline data={sparklineData} className="text-brand-green-500" /> : null}
      </div>
    </Link>
  );
}
