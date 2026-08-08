import { formatDistanceToNow } from "date-fns";
import { Mail, MessageSquare, type LucideIcon } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";

const CHANNEL_ICON: Record<string, LucideIcon> = { EMAIL: Mail, SMS: MessageSquare };

export default async function ProviderNotificationsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        pretitle="Professional"
        title="Notifications"
        description={notifications.length === 0 ? "Nothing yet" : `${notifications.length} recent`}
      />

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          You&apos;ll see job updates and account alerts here.
        </div>
      ) : (
        <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
          {notifications.map((notification) => {
            const Icon = CHANNEL_ICON[notification.channel] ?? Mail;
            return (
              <div key={notification.id} className="flex items-start gap-3 p-4">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-600" />
                <div className="flex-1">
                  <p className="text-sm text-ink">{notification.content}</p>
                  <p className="mt-0.5 text-xs text-ink-faint">
                    {formatDistanceToNow(notification.createdAt, { addSuffix: true })} · {notification.channel}
                  </p>
                </div>
                {notification.sentStatus === "FAILED" ? (
                  <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    Failed to send
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
