import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LayoutDashboard, Inbox, Briefcase, Wallet, User } from "lucide-react";
import { auth } from "@/lib/auth";
import { AppShell, type NavItem } from "@/components/shared/app-shell";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/provider/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Requests", href: "/provider/requests", icon: <Inbox className="h-4 w-4" /> },
  { label: "Jobs", href: "/provider/jobs", icon: <Briefcase className="h-4 w-4" /> },
  { label: "Earnings", href: "/provider/earnings", icon: <Wallet className="h-4 w-4" /> },
  { label: "Profile", href: "/provider/profile", icon: <User className="h-4 w-4" /> },
];

export default async function ProviderLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.isProvider) redirect("/login");

  return (
    <AppShell
      role="Provider"
      navItems={NAV_ITEMS}
      userName={session.user.name ?? session.user.email ?? "Provider"}
      userPhotoUrl={session.user.photoUrl}
      roleSwitch={session.user.isClient ? { label: "Switch to Client", href: "/client/dashboard" } : undefined}
    >
      {children}
    </AppShell>
  );
}
