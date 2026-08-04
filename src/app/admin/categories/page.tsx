import { prisma } from "@/lib/prisma";
import { CategoryToggle } from "./category-toggle";
import { NewCategoryForm } from "./new-category-form";

export default async function AdminCategoriesPage() {
  const categories = await prisma.serviceCategory.findMany({
    include: { _count: { select: { providerServices: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Categories</h1>

      <NewCategoryForm />

      <div className="rounded-2xl border border-neutral-200 bg-white">
        <div className="divide-y divide-neutral-100">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-neutral-900">{category.name}</p>
                <p className="text-xs text-neutral-400">
                  {category._count.providerServices} provider{category._count.providerServices === 1 ? "" : "s"} offering
                </p>
              </div>
              <CategoryToggle categoryId={category.id} active={category.active} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
