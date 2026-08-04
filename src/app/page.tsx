import { auth } from "@/lib/auth";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { ProductPreview } from "@/components/marketing/product-preview";
import { CategoryShowcase } from "@/components/marketing/category-showcase";
import { TrustSection } from "@/components/marketing/trust-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

function roleHomeHref(user: { isAdmin: boolean; isProvider: boolean; isClient: boolean }): string {
  if (user.isAdmin) return "/admin/dashboard";
  if (user.isProvider) return "/provider/dashboard";
  return "/client/dashboard";
}

export default async function HomePage() {
  const session = await auth();
  const dashboardHref = session?.user ? roleHomeHref(session.user) : null;

  return (
    <main className="flex flex-1 flex-col">
      <Hero dashboardHref={dashboardHref} />
      <HowItWorks />
      <ProductPreview />
      <CategoryShowcase />
      <TrustSection />
      <CtaBanner dashboardHref={dashboardHref} />
      <MarketingFooter />
    </main>
  );
}
