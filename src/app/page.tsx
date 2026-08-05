import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { ProductPreview } from "@/components/marketing/product-preview";
import { CategoryShowcase } from "@/components/marketing/category-showcase";
import { TrustSection } from "@/components/marketing/trust-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <HowItWorks />
      <ProductPreview />
      <CategoryShowcase />
      <TrustSection />
      <CtaBanner />
      <MarketingFooter />
    </main>
  );
}
