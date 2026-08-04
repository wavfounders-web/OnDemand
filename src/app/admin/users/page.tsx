import { prisma } from "@/lib/prisma";
import { SuspendToggle } from "./suspend-toggle";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    include: { providerProfile: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Users</h1>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Strikes</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3 font-medium text-neutral-900">{user.name}</td>
                <td className="px-4 py-3 text-neutral-500">{user.email}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {user.isClient ? (
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">Client</span>
                    ) : null}
                    {user.isProvider ? (
                      <span className="rounded-full bg-brand-blue-100 px-2 py-0.5 text-xs text-brand-blue-700">Provider</span>
                    ) : null}
                    {user.isAdmin ? (
                      <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-white">Admin</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-500">{user.providerProfile?.strikeCount ?? "—"}</td>
                <td className="px-4 py-3">
                  {user.providerProfile ? (
                    <SuspendToggle providerId={user.providerProfile.id} suspended={user.providerProfile.suspended} />
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
