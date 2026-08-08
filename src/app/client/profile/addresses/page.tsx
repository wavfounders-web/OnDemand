import { MapPin } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { AddAddressForm } from "./add-address-form";
import { AddressRowActions } from "./address-row-actions";

export default async function SavedAddressesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const addresses = await prisma.savedAddress.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        pretitle="Client"
        title="Saved Addresses"
        description={`${addresses.length} address${addresses.length === 1 ? "" : "es"}`}
      />

      {addresses.length > 0 ? (
        <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
          {addresses.map((address) => (
            <div key={address.id} className="flex items-start justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-600" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink">{address.label}</p>
                    {address.isPrimary ? (
                      <span className="rounded-full bg-brand-green-100 px-2 py-0.5 text-xs font-medium text-brand-green-600">
                        Primary
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm text-ink-faint">
                    {address.addressLine}, {address.parish.replace(/_/g, " ")}
                  </p>
                </div>
              </div>
              <AddressRowActions addressId={address.id} isPrimary={address.isPrimary} />
            </div>
          ))}
        </div>
      ) : null}

      <AddAddressForm />
    </div>
  );
}
