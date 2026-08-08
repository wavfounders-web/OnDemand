import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Home, Sparkles, ClipboardList, Wallet, User, Bell, Award } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell, type NavItem } from "@/components/shared/app-shell";

export default async function ClientLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.isClient) redirect("/login");

  const now = new Date();
  const recentNotifications = await prisma.notification.count({
    where: { userId: session.user.id, createdAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } },
  });

  const NAV_ITEMS: NavItem[] = [
    { label: "Home", href: "/client/dashboard", icon: <Home className="h-4 w-4" /> },
    { label: "Request a pro", href: "/client/request", icon: <Sparkles className="h-4 w-4" /> },
    { label: "My Bookings", href: "/client/bookings", icon: <ClipboardList className="h-4 w-4" /> },
    { label: "Wallet", href: "/client/wallet", icon: <Wallet className="h-4 w-4" /> },
    { label: "Rewards", href: "/client/rewards", icon: <Award className="h-4 w-4" /> },
    { label: "Notifications", href: "/client/notifications", icon: <Bell className="h-4 w-4" />, badge: recentNotifications },
    { label: "Profile", href: "/client/profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <AppShell
      role="Client"
      navItems={NAV_ITEMS}
      userName={session.user.name ?? session.user.email ?? "Client"}
      userPhotoUrl={session.user.photoUrl}
      roleSwitch={session.user.isProvider ? { label: "Switch to Provider", href: "/provider/dashboard" } : undefined}
    >
      {children}
    </AppShell>
  );
}
