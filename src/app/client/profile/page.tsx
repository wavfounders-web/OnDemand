import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/shared/avatar";
import { ProfileForm } from "./profile-form";
import { becomeProviderAction } from "./actions";

export default async function ClientProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Profile</h1>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <Avatar src={user.photoUrl} name={user.name} size={64} />
          <div>
            <p className="font-semibold text-neutral-900">{user.name}</p>
            <p className="text-sm text-neutral-500">{user.email}</p>
          </div>
        </div>
        <ProfileForm defaultName={user.name} defaultPhone={user.phone ?? ""} defaultParish={user.parish ?? "KINGSTON"} />
      </div>

      {!user.isProvider ? (
        <div className="rounded-2xl border border-dashed border-brand-blue-400 bg-brand-blue-50 p-6">
          <h2 className="font-semibold text-neutral-900">Want to offer services too?</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Switch on your Provider account to list services, accept jobs, and get paid. You&apos;ll
            need to submit ID and certification/portfolio for verification before going live.
          </p>
          <form action={becomeProviderAction} className="mt-4">
            <button
              type="submit"
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Become a Provider
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
