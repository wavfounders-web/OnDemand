import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LayoutDashboard, ShieldCheck, Users, Tags, ClipboardList, AlertTriangle } from "lucide-react";
import { auth } from "@/lib/auth";
import { AppShell, type NavItem } from "@/components/shared/app-shell";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Verification", href: "/admin/verification", icon: <ShieldCheck className="h-4 w-4" /> },
  { label: "Users", href: "/admin/users", icon: <Users className="h-4 w-4" /> },
  { label: "Categories", href: "/admin/categories", icon: <Tags className="h-4 w-4" /> },
  { label: "Bookings", href: "/admin/bookings", icon: <ClipboardList className="h-4 w-4" /> },
  { label: "Disputes", href: "/admin/disputes", icon: <AlertTriangle className="h-4 w-4" /> },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.isAdmin) redirect("/login");

  return (
    <AppShell
      role="Admin"
      navItems={NAV_ITEMS}
      userName={session.user.name ?? session.user.email ?? "Admin"}
      userPhotoUrl={session.user.photoUrl}
    >
      {children}
    </AppShell>
  );
}
