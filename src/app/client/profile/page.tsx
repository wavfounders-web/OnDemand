import { redirect } from "next/navigation";
import Link from "next/link";
import { MapPin, CreditCard, ChevronRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/shared/avatar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ProfileForm } from "./profile-form";
import { becomeProviderAction } from "./actions";

import { Button } from "@/components/ui/button";
export default async function ClientProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Profile</h1>

      <div className="rounded-2xl border border-hairline bg-panel p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <Avatar src={user.photoUrl} name={user.name} size={64} />
          <div>
            <p className="font-semibold text-ink">{user.name}</p>
            <p className="text-sm text-ink-faint">{user.email}</p>
          </div>
        </div>
        <ProfileForm defaultName={user.name} defaultPhone={user.phone ?? ""} defaultParish={user.parish ?? "KINGSTON"} />
      </div>

      <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
        <Link href="/client/profile/addresses" className="flex items-center justify-between p-4 transition hover:bg-panel-muted">
          <span className="flex items-center gap-3 text-sm font-medium text-ink">
            <MapPin className="h-4 w-4 text-brand-green-600" />
            Saved Addresses
          </span>
          <ChevronRight className="h-4 w-4 text-ink-faint" />
        </Link>
        <Link href="/client/profile/payment-methods" className="flex items-center justify-between p-4 transition hover:bg-panel-muted">
          <span className="flex items-center gap-3 text-sm font-medium text-ink">
            <CreditCard className="h-4 w-4 text-brand-green-600" />
            Payment Methods
          </span>
          <ChevronRight className="h-4 w-4 text-ink-faint" />
        </Link>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-hairline bg-panel p-4">
        <div>
          <p className="text-sm font-medium text-ink">Appearance</p>
          <p className="text-xs text-ink-faint">Switch between light and dark mode.</p>
        </div>
        <ThemeToggle />
      </div>

      {!user.isProvider ? (
        <div className="rounded-2xl border border-dashed border-brand-green-400 bg-brand-green-100 p-6">
          <h2 className="font-semibold text-ink">Want to offer services too?</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Switch on your Provider account to list services, accept jobs, and get paid. You&apos;ll
            need to submit ID and certification/portfolio for verification before going live.
          </p>
          <form action={becomeProviderAction} className="mt-4">
            <Button variant="unstyled" size="unstyled"
              type="submit"
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Become a Provider
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
