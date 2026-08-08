import Link from "next/link";
import Image from "next/image";
import { Layers, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CATEGORY_VISUALS } from "@/lib/category-visuals";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { ImmersiveSection } from "@/components/marketing/immersive-section";

export const revalidate = 60;

export default async function ServicesPage() {
  const categories = await prisma.serviceCategory.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  const proCounts = await prisma.providerService.groupBy({
    by: ["categoryId"],
    where: {
      provider: { verificationStatus: "APPROVED", suspended: false, available: true },
    },
    _count: true,
  });
  const proCountByCategory = new Map(proCounts.map((row) => [row.categoryId, row._count]));

  return (
    <main className="flex flex-1 flex-col">
      <ImmersiveSection
        photoSrc="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2400&auto=format&fit=crop"
        photoAlt="A tradesperson at work"
        overlay="bg-[linear-gradient(115deg,rgba(15,31,77,0.94)_0%,rgba(29,78,216,0.82)_45%,rgba(16,185,129,0.5)_100%)]"
        className="py-28"
      >
        <MarketingNav />
        <div className="bg-grain absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-16 sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-100">
            Every trade, one app
          </p>
          <h1 className="font-display mt-3 max-w-xl text-4xl font-medium tracking-tight text-white sm:text-5xl">
            Browse services
          </h1>
          <p className="mt-4 max-w-lg text-white/80">
            Verified pros across {categories.length} trade categor{categories.length === 1 ? "y" : "ies"} — pick one to
            see how booking works.
          </p>
        </div>
      </ImmersiveSection>

      <section className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const visual = CATEGORY_VISUALS[category.name];
            const proCount = proCountByCategory.get(category.id) ?? 0;

            return (
              <Link
                key={category.id}
                href={`/services/${category.slug}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl border border-hairline transition hover:border-brand-green-400"
              >
                {visual ? (
                  <Image
                    src={visual.photo}
                    alt={`A professional providing ${category.name.toLowerCase()} services`}
                    fill
                    className="object-cover transition duration-500 ease-out group-hover:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-brand-blue-900">
                    <Layers className="h-10 w-10 text-white/40" />
                  </div>
                )}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,31,77,0.1)_0%,rgba(10,20,45,0.55)_55%,rgba(10,20,45,0.95)_100%)]" />

                <div className="relative p-5">
                  {proCount > 0 ? (
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-brand-green-100 backdrop-blur">
                      Pros ready to help
                    </span>
                  ) : null}
                  <p className="mt-3 text-lg font-semibold text-white">{category.name}</p>
                  {visual ? <p className="mt-1 text-sm leading-snug text-white/70">{visual.description}</p> : null}
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-green-400 transition group-hover:gap-1.5">
                    See how it works <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <MarketingFooter />
    </main>
  );
}
