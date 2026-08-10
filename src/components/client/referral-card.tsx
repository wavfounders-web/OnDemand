"use client";

import { useState } from "react";
import { Copy, Check, Users, Gift } from "lucide-react";

import { Button } from "@/components/ui/button";
interface ReferralCardProps {
  referralLink: string;
  referredCount: number;
  qualifiedCount: number;
  xpFromReferrals: number;
}

export function ReferralCard({ referralLink, referredCount, qualifiedCount, xpFromReferrals }: ReferralCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-2xl border border-hairline bg-panel p-6">
      <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-faint">Invite friends</h2>
      <p className="mb-4 text-sm text-ink-soft">
        Share your link. When a friend you refer completes their first booking, you earn XP and they get a discount.
      </p>

      <div className="flex items-center gap-2 rounded-lg border border-hairline-strong bg-panel-muted px-3 py-2.5">
        <span className="flex-1 truncate text-sm text-ink">{referralLink}</span>
        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={handleCopy}
          className="flex shrink-0 items-center gap-1.5 rounded-md bg-brand-green-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-green-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="flex items-center justify-center gap-1 text-xs text-ink-faint">
            <Users className="h-3.5 w-3.5" /> Referred
          </p>
          <p className="mt-1 text-lg font-semibold text-ink">{referredCount}</p>
        </div>
        <div>
          <p className="text-xs text-ink-faint">Qualified</p>
          <p className="mt-1 text-lg font-semibold text-ink">{qualifiedCount}</p>
        </div>
        <div>
          <p className="flex items-center justify-center gap-1 text-xs text-ink-faint">
            <Gift className="h-3.5 w-3.5" /> XP earned
          </p>
          <p className="mt-1 text-lg font-semibold text-brand-green-600">{xpFromReferrals}</p>
        </div>
      </div>
    </div>
  );
}
