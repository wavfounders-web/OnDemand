import { redirect } from "next/navigation";
import { Award, CheckCircle2, Sparkles } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getXpProfile } from "@/lib/services/xp";
import { getReferralStats } from "@/lib/services/referral";
import { XP_REASON_LABELS } from "@/lib/xp-constants";
import { ReferralCard } from "@/components/client/referral-card";

export const dynamic = "force-dynamic";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default async function ClientRewardsPage() {
  const session = await auth();
  if (!session?.user?.isClient) redirect("/login");

  const [profile, completedBookings, recentActivity, referralStats] = await Promise.all([
    getXpProfile(session.user.id),
    prisma.booking.count({
      where: { clientId: session.user.id, status: { in: ["COMPLETED", "FINAL_PAID", "CLOSED"] } },
    }),
    prisma.xpTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    getReferralStats(session.user.id),
  ]);

  const progressPercent = Math.round(profile.progressToNext * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Rewards</h1>

      <div className="rounded-2xl border border-hairline bg-panel p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-blue-100 to-brand-green-100 text-brand-green-600">
            <Award className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Your level</p>
            <p className="text-lg font-semibold text-ink">{profile.level.name}</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs text-ink-faint">
            <span>{profile.xp.toLocaleString()} XP</span>
            <span>{profile.next ? `${profile.next.minXp.toLocaleString()} XP for ${profile.next.name}` : "Top level reached"}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-panel-subtle">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-blue-500 to-brand-green-500 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-hairline bg-panel p-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed bookings
          </p>
          <p className="mt-2 text-2xl font-semibold text-ink">{completedBookings}</p>
        </div>
        <div className="rounded-2xl border border-hairline bg-panel p-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <Sparkles className="h-3.5 w-3.5" />
            Total XP earned
          </p>
          <p className="mt-2 text-2xl font-semibold text-ink">{profile.xp.toLocaleString()}</p>
        </div>
      </div>

      {referralStats.code ? (
        <ReferralCard
          referralLink={`${APP_URL}/r/${referralStats.code}`}
          referredCount={referralStats.referredCount}
          qualifiedCount={referralStats.qualifiedCount}
          xpFromReferrals={referralStats.xpFromReferrals}
        />
      ) : null}

      <div className="rounded-2xl border border-hairline bg-panel p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-faint">Recent activity</h2>
        {recentActivity.length === 0 ? (
          <p className="text-sm text-ink-faint">No XP activity yet — book a service to start earning.</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {recentActivity.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{XP_REASON_LABELS[entry.reason] ?? entry.reason}</p>
                  <p className="text-xs text-ink-faint">
                    {entry.createdAt.toLocaleDateString("en-JM", { dateStyle: "medium" })}
                  </p>
                </div>
                <span className="font-semibold text-brand-green-600">+{entry.amount} XP</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
