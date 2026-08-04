import Link from "next/link";
import { Users, ShieldCheck, ClipboardList, AlertTriangle, Banknote } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [userCount, providerCount, pendingVerifications, bookingCount, openDisputes, payments] =
    await Promise.all([
      prisma.user.count(),
      prisma.providerProfile.count(),
      prisma.providerProfile.count({ where: { verificationStatus: "PENDING" } }),
      prisma.booking.count(),
      prisma.dispute.count({ where: { status: { in: ["OPEN", "UNDER_REVIEW"] } } }),
      prisma.payment.findMany({ where: { status: "SUCCEEDED", type: { in: ["DEPOSIT", "FINAL"] } } }),
    ]);

  const gmv = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

  const cards = [
    { label: "Users", value: userCount, icon: Users, href: "/admin/users" },
    { label: "Providers", value: providerCount, icon: Users, href: "/admin/users" },
    { label: "Pending verifications", value: pendingVerifications, icon: ShieldCheck, href: "/admin/verification" },
    { label: "Total bookings", value: bookingCount, icon: ClipboardList, href: "/admin/bookings" },
    { label: "Open disputes", value: openDisputes, icon: AlertTriangle, href: "/admin/disputes" },
    { label: "Gross volume", value: `J$${gmv.toLocaleString()}`, icon: Banknote, href: "/admin/bookings" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Admin Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-blue-400"
          >
            <card.icon className="mb-2 h-5 w-5 text-brand-blue-600" />
            <p className="text-2xl font-semibold text-neutral-900">{card.value}</p>
            <p className="text-sm text-neutral-500">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
