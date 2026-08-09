import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LayoutDashboard, ShieldCheck, Users, Tags, ClipboardList, AlertTriangle, Settings } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell, type NavItem } from "@/components/shared/app-shell";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.isAdmin) redirect("/login");

  const [pendingVerifications, openDisputes] = await Promise.all([
    prisma.providerProfile.count({ where: { verificationStatus: "PENDING" } }),
    prisma.dispute.count({ where: { status: { in: ["OPEN", "UNDER_REVIEW"] } } }),
  ]);

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      label: "Verification",
      href: "/admin/verification",
      icon: <ShieldCheck className="h-4 w-4" />,
      badge: pendingVerifications,
    },
    { label: "Users", href: "/admin/users", icon: <Users className="h-4 w-4" /> },
    { label: "Categories", href: "/admin/categories", icon: <Tags className="h-4 w-4" /> },
    { label: "Bookings", href: "/admin/bookings", icon: <ClipboardList className="h-4 w-4" /> },
    { label: "Disputes", href: "/admin/disputes", icon: <AlertTriangle className="h-4 w-4" />, badge: openDisputes },
    { label: "Settings", href: "/admin/settings", icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <AppShell
      role="Admin"
      navItems={navItems}
      userName={session.user.name ?? session.user.email ?? "Admin"}
      userPhotoUrl={session.user.photoUrl}
    >
      {children}
    </AppShell>
  );
}
