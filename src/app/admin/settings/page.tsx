import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { ConfigForm } from "./config-form";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session?.user?.isAdmin) redirect("/login");

  const config = await getPlatformConfig();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Settings</h1>

      <div className="flex items-center justify-between rounded-2xl border border-hairline bg-panel p-4">
        <div>
          <p className="text-sm font-medium text-ink">Appearance</p>
          <p className="text-xs text-ink-faint">Switch between light and dark mode.</p>
        </div>
        <ThemeToggle />
      </div>

      <div className="rounded-2xl border border-hairline bg-panel p-6">
        <h2 className="mb-1 text-lg font-semibold text-ink">Rewards & matching</h2>
        <p className="mb-5 text-sm text-ink-faint">
          Controls the XP economy, referral discount, provider-matching weights, and dispatch timing platform-wide.
        </p>
        <ConfigForm
          defaults={{
            xpAccountCreation: config.xpAccountCreation,
            xpFirstBooking: config.xpFirstBooking,
            xpCompletedBooking: config.xpCompletedBooking,
            xpReview: config.xpReview,
            xpReferral: config.xpReferral,
            xpReferralBooking: config.xpReferralBooking,
            referralDiscountType: config.referralDiscountType,
            referralDiscountAmount: Number(config.referralDiscountAmount),
            matchParishWeight: config.matchParishWeight,
            matchRatingWeight: config.matchRatingWeight,
            matchCompletionWeight: config.matchCompletionWeight,
            matchCancellationWeight: config.matchCancellationWeight,
            matchWorkloadPenaltyPerBooking: config.matchWorkloadPenaltyPerBooking,
            matchWorkloadCap: config.matchWorkloadCap,
            matchBudgetWeight: config.matchBudgetWeight,
            offerWindowSeconds: config.offerWindowSeconds,
          }}
        />
      </div>
    </div>
  );
}
