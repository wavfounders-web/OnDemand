import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BioForm } from "./bio-form";
import { ServiceForm } from "./service-form";
import { VerificationForm } from "./verification-form";

export default async function ProviderProfilePage() {
  const session = await auth();
  if (!session?.user?.providerProfileId) redirect("/login");

  const [provider, categories] = await Promise.all([
    prisma.providerProfile.findUniqueOrThrow({
      where: { id: session.user.providerProfileId },
      include: { services: { include: { category: true } } },
    }),
    prisma.serviceCategory.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Provider Profile</h1>

      <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-500">About you</h2>
        <BioForm defaultBio={provider.bio ?? ""} />
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-500">Services</h2>
        <ServiceForm
          categories={categories}
          existingServices={provider.services.map((service) => ({
            categoryId: service.categoryId,
            categoryName: service.category.name,
            price: Number(service.price),
            description: service.description,
          }))}
        />
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Verification
        </h2>
        <VerificationForm status={provider.verificationStatus} />
      </section>
    </div>
  );
}
