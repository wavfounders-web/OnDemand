import Link from "next/link";
import { notFound } from "next/navigation";
import { Layers, ShieldCheck, Clock, Banknote } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CATEGORY_VISUALS } from "@/lib/category-visuals";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { ImmersiveSection } from "@/components/marketing/immersive-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { BookingWalkthrough } from "@/components/marketing/booking-walkthrough";
import { ValueProp } from "@/components/marketing/value-prop";

const FALLBACK_PHOTO = "https://images.unsplash.com/photo-1466779561253-0a08336ba2ab?q=80&w=2400&auto=format&fit=crop";

export const revalidate = 60;

interface ServiceCategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ServiceCategoryPage({ params }: ServiceCategoryPageProps) {
  const { slug } = await params;
  const category = await prisma.serviceCategory.findUnique({ where: { slug } });
  if (!category || !category.active) notFound();

  const proCount = await prisma.providerService.count({
    where: {
      categoryId: category.id,
      provider: { verificationStatus: "APPROVED", suspended: false, available: true },
    },
  });

  const visual = CATEGORY_VISUALS[category.name];
  const Icon = visual?.icon ?? Layers;

  return (
    <main className="flex flex-1 flex-col">
      <ImmersiveSection
        photoSrc={visual?.photo ?? FALLBACK_PHOTO}
        photoAlt={`A professional providing ${category.name.toLowerCase()} services`}
        overlay="bg-[linear-gradient(115deg,rgba(15,31,77,0.94)_0%,rgba(29,78,216,0.82)_45%,rgba(16,185,129,0.5)_100%)]"
        className="py-28"
      >
        <MarketingNav />
        <div className="bg-grain absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-16 sm:px-10">
          <Link href="/services" className="text-sm text-white/70 underline decoration-dotted hover:text-white">
            ← All services
          </Link>
          <span className="mt-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-brand-green-100 backdrop-blur">
            <Icon className="h-5 w-5" />
          </span>
          <h1 className="font-display mt-4 max-w-xl text-4xl font-medium tracking-tight text-white sm:text-5xl">
            {category.name}
          </h1>
          <p className="mt-4 max-w-lg text-white/80">
            {visual?.description ?? `Verified ${category.name.toLowerCase()} professionals, booked in minutes.`}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="rounded-full bg-brand-green-500 px-7 py-3.5 text-sm font-semibold text-brand-ink shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition hover:bg-brand-green-400"
            >
              Get started
            </Link>
            {proCount > 0 ? (
              <span className="text-sm text-white/70">Verified pros ready to help</span>
            ) : null}
          </div>
        </div>
      </ImmersiveSection>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <ValueProp icon={ShieldCheck} title="Verified pros" copy="Every provider submits ID and certification before appearing in search." />
          <ValueProp icon={Banknote} title="Upfront pricing" copy="See rates before you book — only a 20% deposit is due once a pro accepts." />
          <ValueProp icon={Clock} title="Track in real time" copy="Chat directly with your pro and follow the job status from request to done." />
        </div>
      </section>

      <BookingWalkthrough categoryName={category.name} categoryIcon={<Icon className="h-5 w-5" />} />

      <CtaBanner />
      <MarketingFooter />
    </main>
  );
}
