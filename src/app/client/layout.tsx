import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Compass, ClipboardList, Wallet, User } from "lucide-react";
import { auth } from "@/lib/auth";
import { AppShell, type NavItem } from "@/components/shared/app-shell";

const NAV_ITEMS: NavItem[] = [
  { label: "Browse", href: "/client/dashboard", icon: <Compass className="h-4 w-4" /> },
  { label: "My Bookings", href: "/client/bookings", icon: <ClipboardList className="h-4 w-4" /> },
  { label: "Wallet", href: "/client/wallet", icon: <Wallet className="h-4 w-4" /> },
  { label: "Profile", href: "/client/profile", icon: <User className="h-4 w-4" /> },
];

export default async function ClientLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.isClient) redirect("/login");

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
