import Link from "next/link";
import Image from "next/image";
import { Star, MapPin } from "lucide-react";
import { VerifiedBadge } from "@/components/shared/verified-badge";

export interface ProviderCardData {
  providerId: string;
  name: string;
  parish: string;
  categoryName: string;
  price: number;
  averageRating: number;
  reviewCount: number;
  bio: string | null;
  photoUrl: string | null;
}

export function ProviderCard({ provider }: { provider: ProviderCardData }) {
  return (
    <Link
      href={`/client/providers/${provider.providerId}`}
      className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-brand-blue-50 ring-2 ring-white shadow-sm">
            {provider.photoUrl ? (
              <Image src={provider.photoUrl} alt={provider.name} fill className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-brand-blue-600">
                {provider.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <p className="font-semibold text-neutral-900">{provider.name}</p>
            <p className="text-sm text-brand-blue-600">{provider.categoryName}</p>
            <VerifiedBadge className="mt-1" />
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {provider.averageRating > 0 ? provider.averageRating.toFixed(1) : "New"}
          {provider.reviewCount > 0 ? ` (${provider.reviewCount})` : ""}
        </div>
      </div>

      {provider.bio ? (
        <p className="mt-3 line-clamp-2 text-sm text-neutral-500">{provider.bio}</p>
      ) : null}

      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
        <span className="flex items-center gap-1 text-xs text-neutral-400">
          <MapPin className="h-3.5 w-3.5" />
          {provider.parish.replace("_", " ")}
        </span>
        <span className="text-sm font-semibold text-neutral-900">
          from J${provider.price.toLocaleString()}
        </span>
      </div>
    </Link>
  );
}
