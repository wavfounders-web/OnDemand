import Image from "next/image";
import { format } from "date-fns";
import { FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSignedUrl, STORAGE_BUCKETS } from "@/lib/services/storage";
import { maskAccountNumber } from "@/lib/mask";
import { decryptField } from "@/lib/encryption";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar } from "@/components/shared/avatar";
import { Expandable } from "@/components/shared/expandable";
import { VerificationDecisionForm } from "./verification-decision-form";
import type { ProviderDocumentType, ProviderDocumentStatus } from "@/generated/prisma/enums";

const DOCUMENT_TYPE_LABELS: Record<ProviderDocumentType, string> = {
  ID: "ID document",
  PROOF_OF_ADDRESS: "Proof of address",
  CERTIFICATION: "Certification / portfolio",
  POLICE_RECORD: "Police record",
};

function calculateAge(dateOfBirth: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age -= 1;
  }
  return age;
}

const DOCUMENT_STATUS_TONE: Record<ProviderDocumentStatus, string> = {
  NOT_STARTED: "bg-panel-subtle text-ink-faint",
  REQUIRED: "bg-red-100 text-red-700",
  UNDER_REVIEW: "bg-amber-100 text-amber-700",
  VERIFIED: "bg-brand-green-100 text-brand-green-600",
  REJECTED: "bg-red-100 text-red-700",
};

const DOCUMENT_STATUS_LABELS: Record<ProviderDocumentStatus, string> = {
  NOT_STARTED: "Not started",
  REQUIRED: "Required",
  UNDER_REVIEW: "Under review",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
};

function daysWaitingLabel(since: Date): string {
  const days = Math.floor((Date.now() - since.getTime()) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "Waiting < 1 day";
  return `Waiting ${days} day${days === 1 ? "" : "s"}`;
}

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
    include: { user: true, documents: true },
    orderBy: { updatedAt: "asc" },
  });

  const providersWithUrls = await Promise.all(
    providers.map(async (provider) => {
      const policeRecordPath = provider.documents.find((document) => document.type === "POLICE_RECORD")?.fileUrl ?? null;
      return {
        ...provider,
        idDocumentSignedUrl: await resolveDocumentUrl(provider.idDocumentUrl),
        certificationSignedUrl: await resolveDocumentUrl(provider.certificationUrl),
        policeRecordSignedUrl: await resolveDocumentUrl(policeRecordPath),
      };
    })
  );

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        pretitle="Operations"
        title="Verification Queue"
        description={
          providersWithUrls.length === 0
            ? "Nothing pending review"
            : `${providersWithUrls.length} provider${providersWithUrls.length === 1 ? "" : "s"} awaiting verification`
        }
      />

      {providersWithUrls.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline-strong bg-panel py-16 text-center text-ink-faint">
          Nothing pending review.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {providersWithUrls.map((provider) => (
            <div key={provider.id} className="rounded-xl border border-hairline bg-panel p-5">
              <Expandable
                summary={
                  <div className="flex gap-3">
                    <Avatar src={provider.user.photoUrl} name={provider.user.name} size={40} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-ink">{provider.user.name}</p>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                          {daysWaitingLabel(provider.updatedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-ink-faint">{provider.user.email}</p>
                    </div>
                  </div>
                }
              >
                <div className="space-y-4">
                  {provider.bio ? <p className="text-sm text-ink-soft">{provider.bio}</p> : null}

                  <div className="flex flex-wrap gap-2">
                    {(["ID", "PROOF_OF_ADDRESS", "POLICE_RECORD", "CERTIFICATION"] as ProviderDocumentType[]).map((type) => {
                      const status = provider.documents.find((document) => document.type === type)?.status ?? "NOT_STARTED";
                      return (
                        <span
                          key={type}
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${DOCUMENT_STATUS_TONE[status]}`}
                        >
                          {DOCUMENT_TYPE_LABELS[type]}: {DOCUMENT_STATUS_LABELS[status]}
                        </span>
                      );
                    })}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                      Submitted documents
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <DocumentThumbnail url={provider.idDocumentSignedUrl} label="ID document" />
                      <DocumentThumbnail url={provider.policeRecordSignedUrl} label="Police record" />
                      <DocumentThumbnail url={provider.certificationSignedUrl} label="Certification" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-hairline bg-panel-muted p-3 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Age</p>
                      <p className="text-ink">{provider.dateOfBirth ? `${calculateAge(provider.dateOfBirth)} yrs` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">TRN</p>
                      <p className="text-ink">{provider.trn ? decryptField(provider.trn) : "-"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Bank</p>
                      <p className="text-ink">{provider.bankName ?? "-"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Account</p>
                      <p className="text-ink">
                        {provider.bankAccountNumber ? maskAccountNumber(decryptField(provider.bankAccountNumber)) : "-"}
                      </p>
                    </div>
                  </div>

                  {provider.portfolioUrls.length > 0 ? (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">Portfolio</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {provider.portfolioUrls.map((url) => (
                          <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden rounded-lg">
                            <Image src={url} alt="Portfolio work" fill sizes="120px" className="object-cover" />
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {provider.verificationNotes ? (
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                        Prior admin notes
                      </p>
                      <p className="text-sm text-ink-soft">{provider.verificationNotes}</p>
                    </div>
                  ) : null}

                  <p className="text-xs text-ink-faint">
                    Submitted {format(provider.updatedAt, "MMM d, yyyy 'at' h:mm a")}
                  </p>

                  <VerificationDecisionForm providerId={provider.id} />
                </div>
              </Expandable>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DocumentThumbnail({ url, label }: { url: string | null; label: string }) {
  if (!url) {
    return (
      <div className="flex h-24 w-24 flex-col items-center justify-center rounded-lg border border-dashed border-hairline text-center text-xs text-ink-faint">
        No {label.toLowerCase()}
      </div>
    );
  }

  const isPdf = url.split("?")[0].toLowerCase().endsWith(".pdf");

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="group">
      <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-panel-muted">
        {isPdf ? (
          <FileText className="h-8 w-8 text-ink-faint transition group-hover:text-brand-green-600" />
        ) : (
          <Image src={url} alt={label} fill sizes="96px" className="object-cover transition group-hover:opacity-90" />
        )}
      </div>
      <p className="mt-1 text-center text-xs text-ink-faint">{label}</p>
    </a>
  );
}
