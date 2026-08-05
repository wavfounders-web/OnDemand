import { prisma } from "@/lib/prisma";
import { BrowseFilters } from "@/components/client/browse-filters";
import { ProviderCard, type ProviderCardData } from "@/components/client/provider-card";
import type { Parish } from "@/generated/prisma/enums";

interface BrowsePageProps {
  searchParams: Promise<{ category?: string; parish?: string }>;
}

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const { category, parish } = await searchParams;

  const [categories, services] = await Promise.all([
    prisma.serviceCategory.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.providerService.findMany({
      where: {
        ...(category ? { categoryId: category } : {}),
        provider: {
          verificationStatus: "APPROVED",
          suspended: false,
          available: true,
          ...(parish ? { user: { parish: parish as Parish } } : {}),
        },
      },
      include: { category: true, provider: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const providerCards: ProviderCardData[] = services.map((service) => ({
    providerId: service.providerId,
    name: service.provider.user.name,
    parish: service.provider.user.parish ?? "KINGSTON",
    categoryName: service.category.name,
    price: Number(service.price),
    averageRating: service.provider.averageRating,
    reviewCount: service.provider.reviewCount,
    bio: service.provider.bio,
    photoUrl: service.provider.user.photoUrl,
  }));

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Browse providers</h1>
          <p className="text-sm text-neutral-500">Verified pros across Kingston &amp; St. Andrew.</p>
        </div>
        <BrowseFilters categories={categories} />
      </div>

      {providerCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center text-neutral-500">
          No providers match those filters yet. Try a different category or parish.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {providerCards.map((provider, index) => (
            <ProviderCard key={`${provider.providerId}-${index}`} provider={provider} />
          ))}
        </div>
      )}
    </div>
  );
}
