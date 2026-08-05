import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Star, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ParishMap } from "@/components/shared/parish-map-loader";
import { VerifiedBadge } from "@/components/shared/verified-badge";

interface ProviderProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function ProviderProfilePage({ params }: ProviderProfilePageProps) {
  const { id } = await params;

  const provider = await prisma.providerProfile.findUnique({
    where: { id },
    include: {
      user: true,
      services: { include: { category: true }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!provider || provider.verificationStatus !== "APPROVED") {
    notFound();
  }

  const reviews = await prisma.review.findMany({
    where: { revieweeId: provider.userId },
    include: { reviewer: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const parish = provider.user.parish ?? "KINGSTON";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-brand-blue-50 ring-4 ring-white shadow-md sm:h-24 sm:w-24">
              {provider.user.photoUrl ? (
                <Image src={provider.user.photoUrl} alt={provider.user.name} fill className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-brand-blue-600">
                  {provider.user.name.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-neutral-900">{provider.user.name}</h1>
                <VerifiedBadge />
              </div>
              <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
                <MapPin className="h-4 w-4" />
                {parish.replace("_", " ")}
              </p>
              <div className="mt-2 flex items-center gap-1 text-sm text-neutral-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-medium">
                  {provider.averageRating > 0 ? provider.averageRating.toFixed(1) : "New provider"}
                </span>
                {provider.reviewCount > 0 ? (
                  <span className="text-neutral-400">({provider.reviewCount} reviews)</span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {provider.bio ? <p className="mt-4 text-neutral-600">{provider.bio}</p> : null}

        <div className="mt-6">
          <ParishMap parish={parish} label={provider.user.name} />
        </div>

        <div className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Services
          </h2>
          <div className="space-y-2">
            {provider.services.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-neutral-900">{service.category.name}</p>
                  {service.description ? (
                    <p className="text-sm text-neutral-500">{service.description}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-neutral-900">
                    J${Number(service.price).toLocaleString()}
                  </span>
                  <Link
                    href={`/client/providers/${provider.id}/request?category=${service.categoryId}`}
                    className="rounded-lg bg-brand-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-blue-700"
                  >
                    Request
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {reviews.length > 0 ? (
          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
              Reviews
            </h2>
            <div className="space-y-3">
              {reviews.map((review) => (
                <div key={review.id} className="rounded-xl border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-neutral-900">{review.reviewer.name}</p>
                    <div className="flex items-center gap-1 text-sm text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      {review.rating}
                    </div>
                  </div>
                  {review.comment ? (
                    <p className="mt-1 text-sm text-neutral-600">{review.comment}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
