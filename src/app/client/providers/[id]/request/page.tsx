import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { RequestForm } from "./request-form";

interface RequestPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string }>;
}

export default async function RequestPage({ params, searchParams }: RequestPageProps) {
  const { id } = await params;
  const { category } = await searchParams;
  const session = await auth();

  const [provider, client] = await Promise.all([
    prisma.providerProfile.findUnique({
      where: { id },
      include: { user: true, services: { include: { category: true } } },
    }),
    session?.user?.id
      ? prisma.user.findUnique({ where: { id: session.user.id } })
      : Promise.resolve(null),
  ]);

  if (!provider || provider.verificationStatus !== "APPROVED" || provider.services.length === 0) {
    notFound();
  }

  const services = provider.services.map((service) => ({
    categoryId: service.categoryId,
    categoryName: service.category.name,
    price: Number(service.price),
  }));

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold text-neutral-900">
          Request {provider.user.name}
        </h1>
        <p className="mb-6 mt-1 text-sm text-neutral-500">
          A 20% deposit is required once the provider accepts your request.
        </p>
        <RequestForm
          providerId={provider.id}
          services={services}
          defaultCategoryId={category}
          defaultParish={client?.parish ?? "KINGSTON"}
        />
      </div>
    </div>
  );
}
