import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { RequestWizard } from "./request-wizard";

interface NewRequestPageProps {
  searchParams: Promise<{ description?: string }>;
}

export default async function NewRequestPage({ searchParams }: NewRequestPageProps) {
  const session = await auth();
  if (!session?.user?.isClient) redirect("/login");

  const { description } = await searchParams;

  const [categories, savedAddresses, client] = await Promise.all([
    prisma.serviceCategory.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.savedAddress.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    }),
    prisma.user.findUniqueOrThrow({ where: { id: session.user.id } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader pretitle="Client" title="Request a pro" description="We'll match you with the best available provider." />
      <RequestWizard
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        savedAddresses={savedAddresses.map((address) => ({
          id: address.id,
          label: address.label,
          addressLine: address.addressLine,
          parish: address.parish,
        }))}
        defaultParish={client.parish ?? "KINGSTON"}
        initialDescription={description}
      />
    </div>
  );
}
