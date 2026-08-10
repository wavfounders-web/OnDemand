import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BOOKING_STATUS_LABELS } from "@/lib/booking-constants";
import { PageHeader } from "@/components/shared/page-header";

const STATUS_TONE: Record<string, string> = {
  ACCEPTED: "bg-brand-blue-100 text-brand-blue-700",
  DEPOSIT_PAID: "bg-brand-blue-100 text-brand-blue-700",
  CONFIRMED: "bg-brand-blue-100 text-brand-blue-700",
  ON_THE_WAY: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  FINAL_PAID: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-panel-subtle text-ink-soft",
  EXPIRED: "bg-panel-subtle text-ink-soft",
  DISPUTED: "bg-red-100 text-red-700",
};

export default async function ProviderJobsPage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  const jobs = await prisma.booking.findMany({
    where: { providerId: session.user.providerProfileId, status: { not: "REQUESTED" } },
    include: { client: true, category: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader pretitle="Professional" title="Jobs" description={`${jobs.length} job${jobs.length === 1 ? "" : "s"}`} />

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          No jobs yet. Accepted requests will show up here.
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/provider/jobs/${job.id}`}
              className="flex items-center justify-between rounded-xl border border-hairline bg-panel p-4 transition hover:border-brand-green-400"
            >
              <div>
                <p className="font-medium text-ink">
                  {job.category.name} · {job.client.name}
                </p>
                <p className="flex items-center gap-1 text-sm text-ink-faint">
                  <Calendar className="h-3.5 w-3.5" />
                  {job.scheduledDate.toLocaleDateString("en-JM", { dateStyle: "medium" })}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_TONE[job.status]}`}>
                {BOOKING_STATUS_LABELS[job.status]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
