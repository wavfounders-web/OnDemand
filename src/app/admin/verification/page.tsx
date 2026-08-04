import { prisma } from "@/lib/prisma";
import { getSignedUrl, STORAGE_BUCKETS } from "@/lib/services/storage";
import { VerificationDecisionForm } from "./verification-decision-form";

async function resolveDocumentUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  try {
    return await getSignedUrl(STORAGE_BUCKETS.providerDocuments, path);
  } catch {
    return null;
  }
}

export default async function AdminVerificationPage() {
  const providers = await prisma.providerProfile.findMany({
    where: { verificationStatus: "PENDING" },
    include: { user: true },
    orderBy: { updatedAt: "asc" },
  });

  const providersWithUrls = await Promise.all(
    providers.map(async (provider) => ({
      ...provider,
      idDocumentSignedUrl: await resolveDocumentUrl(provider.idDocumentUrl),
      certificationSignedUrl: await resolveDocumentUrl(provider.certificationUrl),
    }))
  );

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Verification Queue</h1>

      {providersWithUrls.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center text-neutral-500">
          Nothing pending review.
        </div>
      ) : (
        <div className="space-y-4">
          {providersWithUrls.map((provider) => (
            <div key={provider.id} className="rounded-xl border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-neutral-900">{provider.user.name}</p>
                  <p className="text-sm text-neutral-500">{provider.user.email}</p>
                  {provider.bio ? <p className="mt-2 text-sm text-neutral-600">{provider.bio}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-3 text-sm">
                    {provider.idDocumentSignedUrl ? (
                      <a
                        href={provider.idDocumentSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-blue-700 underline"
                      >
                        View ID document
                      </a>
                    ) : (
                      <span className="text-neutral-400">No ID document</span>
                    )}
                    {provider.certificationSignedUrl ? (
                      <a
                        href={provider.certificationSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-blue-700 underline"
                      >
                        View certification / portfolio
                      </a>
                    ) : null}
                  </div>
                </div>
                <VerificationDecisionForm providerId={provider.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
