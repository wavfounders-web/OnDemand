"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  Mail,
  ClipboardList,
  BadgeCheck,
  ShieldCheck,
  Landmark,
  PartyPopper,
  Upload,
  Check,
} from "lucide-react";

interface Step {
  icon: typeof Mail;
  title: string;
  copy: string;
  mockup: ReactNode;
}

function MiniField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-hairline bg-panel px-2.5 py-1.5">
      <p className="text-[10px] uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="text-xs text-ink-soft">{value}</p>
    </div>
  );
}

function MiniUploadRow({ label, done }: { label: string; done?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-hairline bg-panel px-2.5 py-1.5 text-xs">
      <span className="text-ink-soft">{label}</span>
      {done ? (
        <span className="flex items-center gap-1 text-brand-green-600">
          <Check className="h-3 w-3" /> Uploaded
        </span>
      ) : (
        <span className="flex items-center gap-1 text-ink-faint">
          <Upload className="h-3 w-3" /> Attach
        </span>
      )}
    </div>
  );
}

function MockupCard({ children }: { children: ReactNode }) {
  return <div className="max-w-xs space-y-1.5 rounded-xl border border-hairline bg-panel-muted p-3">{children}</div>;
}

const STEPS: Step[] = [
  {
    icon: Mail,
    title: "Create your account",
    copy: "Sign up in seconds with just your email — no password to remember.",
    mockup: (
      <MockupCard>
        <MiniField label="Email" value="you@example.com" />
        <div className="rounded-md bg-brand-green-600 px-2.5 py-1.5 text-center text-xs font-medium text-white">
          Send magic link
        </div>
      </MockupCard>
    ),
  },
  {
    icon: ClipboardList,
    title: "Tell us about your work",
    copy: "Add a short bio, pick the trades you offer, and set your own prices.",
    mockup: (
      <MockupCard>
        <MiniField label="Trade" value="Plumbing" />
        <MiniField label="Price" value="J$4,500" />
      </MockupCard>
    ),
  },
  {
    icon: BadgeCheck,
    title: "Verify your identity",
    copy: "Confirm you're 18+, add your TRN, and upload a government-issued ID.",
    mockup: (
      <MockupCard>
        <MiniField label="Date of birth" value="•• / •• / ••••" />
        <MiniUploadRow label="Government ID" done />
      </MockupCard>
    ),
  },
  {
    icon: ShieldCheck,
    title: "Confirm your address & background",
    copy: "Upload proof of address and a police record so clients can trust who's coming to their door.",
    mockup: (
      <MockupCard>
        <MiniUploadRow label="Proof of address" done />
        <MiniUploadRow label="Police record" />
      </MockupCard>
    ),
  },
  {
    icon: Landmark,
    title: "Add your payout details",
    copy: "Tell us where to send your earnings — paid out weekly, automatically.",
    mockup: (
      <MockupCard>
        <MiniField label="Bank" value="National Commercial Bank" />
        <MiniField label="Account" value="•••• 4821" />
      </MockupCard>
    ),
  },
  {
    icon: PartyPopper,
    title: "Get approved & start earning",
    copy: "Our team reviews your documents — usually within 1–2 business days. Once verified, job offers start coming in.",
    mockup: (
      <MockupCard>
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-100 px-2 py-0.5 text-[11px] font-medium text-brand-green-700">
          <Check className="h-3 w-3" /> Verified
        </span>
        <div className="rounded-md border border-hairline bg-panel px-2.5 py-1.5 text-xs text-ink-soft">
          New job available — Plumbing
        </div>
      </MockupCard>
    ),
  },
];

export function ProviderSignupTimeline() {
  return (
    <section className="bg-panel py-24">
      <div className="mx-auto max-w-4xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-600">How to get started</p>
          <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Six steps from sign-up to your first job.
          </h2>
        </motion.div>

        <div className="relative">
          <div className="absolute bottom-2 left-5 top-2 w-px bg-panel-subtle" aria-hidden />
          <div className="space-y-10">
            {STEPS.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="relative flex gap-6"
              >
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-green-600 text-white shadow-sm">
                  <step.icon className="h-5 w-5" />
                </span>
                <div className="flex-1 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Step {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 max-w-md text-sm text-ink-faint">{step.copy}</p>
                  <div className="mt-3">{step.mockup}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
