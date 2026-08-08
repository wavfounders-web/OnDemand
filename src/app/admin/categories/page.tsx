import Image from "next/image";
import { Layers } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { CATEGORY_VISUALS } from "@/lib/category-visuals";
import { CategoryToggle } from "./category-toggle";
import { NewCategoryForm } from "./new-category-form";

export default async function AdminCategoriesPage() {
  const categories = await prisma.serviceCategory.findMany({
    include: { _count: { select: { providerServices: true } } },
    orderBy: { name: "asc" },
  });

  const activeCount = categories.filter((category) => category.active).length;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        pretitle="Operations"
        title="Categories"
        description={`${activeCount} active of ${categories.length} categories`}
      />

      <NewCategoryForm />

      <div className="rounded-2xl border border-hairline bg-panel">
        <div className="divide-y divide-hairline">
          {categories.map((category) => {
            const visual = CATEGORY_VISUALS[category.name];
            return (
              <div key={category.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-brand-green-100">
                    {visual ? (
                      <Image src={visual.photo} alt="" fill sizes="48px" className="object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-brand-green-600">
                        <Layers className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-ink">{category.name}</p>
                    <p className="text-xs text-ink-faint">
                      {category._count.providerServices} provider{category._count.providerServices === 1 ? "" : "s"} offering
                    </p>
                  </div>
                </div>
                <CategoryToggle categoryId={category.id} active={category.active} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
