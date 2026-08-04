import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { CategoryShowcase } from "@/components/marketing/category-showcase";
import { TrustSection } from "@/components/marketing/trust-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

export default async function HomePage() {
  const session = await auth();

  if (session?.user) {
    if (session.user.isAdmin) redirect("/admin/dashboard");
    if (session.user.isProvider) redirect("/provider/dashboard");
    redirect("/client/dashboard");
  }

  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <HowItWorks />
      <CategoryShowcase />
      <TrustSection />
      <CtaBanner />
      <MarketingFooter />
    </main>
  );
}
