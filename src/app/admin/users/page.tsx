import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { Pagination } from "@/components/shared/pagination";
import { Avatar } from "@/components/shared/avatar";
import { SuspendToggle } from "./suspend-toggle";

const PAGE_SIZE = 25;

interface AdminUsersPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const { q, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { email: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      include: { providerProfile: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const description = q ? `${total} user${total === 1 ? "" : "s"} matching "${q}"` : `${total} total users`;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader pretitle="Operations" title="Users" description={description} actions={<SearchInput placeholder="Search name or email…" />} />

      <div className="overflow-x-auto rounded-2xl border border-hairline bg-panel">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Strikes</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={user.photoUrl} name={user.name} size={32} />
                    <div>
                      <p className="font-medium text-ink">{user.name}</p>
                      <p className="text-xs text-ink-faint">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {user.isClient ? (
                      <span className="rounded-full bg-panel-subtle px-2 py-0.5 text-xs text-ink-soft">Client</span>
                    ) : null}
                    {user.isProvider ? (
                      <span className="rounded-full bg-brand-blue-100 px-2 py-0.5 text-xs text-brand-blue-700">Provider</span>
                    ) : null}
                    {user.isAdmin ? (
                      <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-white">Admin</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-faint">{user.providerProfile?.strikeCount ?? "-"}</td>
                <td className="px-4 py-3">
                  {user.providerProfile ? (
                    <SuspendToggle providerId={user.providerProfile.id} suspended={user.providerProfile.suspended} />
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-ink-faint">
                  No users match your search.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        makeHref={(targetPage) => {
          const params = new URLSearchParams();
          if (q) params.set("q", q);
          params.set("page", String(targetPage));
          return `/admin/users?${params.toString()}`;
        }}
      />
    </div>
  );
}
