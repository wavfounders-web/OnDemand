"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Check, Sparkles } from "lucide-react";

interface BookingWalkthroughProps {
  categoryName: string;
  categoryIcon: ReactNode;
}

const MOCK_MATCHED_PRO = {
  name: "Marcia Reid",
  rating: "4.8",
  price: "4,500",
  photo: "https://images.unsplash.com/photo-1618298363483-e31a31f1a1e2?q=80&w=200&auto=format&fit=crop",
};

export function BookingWalkthrough({ categoryName, categoryIcon }: BookingWalkthroughProps) {
  return (
    <section className="bg-brand-blue-900 py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-xl"
        >
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-green-400 text-brand-blue-900">
            {categoryIcon}
          </span>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-400">Book a pro</p>
          <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Here&apos;s what booking a {categoryName.toLowerCase()} pro looks like.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <WalkthroughCard step={1} title="Describe the job" url="ondemand.app/client/request" delay={0}>
            <div className="space-y-2.5 p-4">
              <div className="rounded-lg border border-hairline p-2.5 text-xs text-ink-soft">
                &ldquo;My {categoryName.toLowerCase()} needs attention — can someone come take a look today?&rdquo;
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-brand-green-100 p-2.5 text-xs text-brand-green-700">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Detected: <span className="font-medium">{categoryName}</span>
              </div>
            </div>
          </WalkthroughCard>

          <WalkthroughCard step={2} title="We match you instantly" url="ondemand.app/client/bookings/..." delay={0.12}>
            <div className="space-y-2.5 p-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-100 px-2 py-0.5 text-[11px] font-medium text-brand-green-700">
                <Check className="h-3 w-3" /> Matched
              </span>
              <div className="flex items-center justify-between rounded-lg border border-hairline p-2.5">
                <div className="flex items-center gap-2">
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                    <Image src={MOCK_MATCHED_PRO.photo} alt={MOCK_MATCHED_PRO.name} fill className="object-cover" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink">{MOCK_MATCHED_PRO.name}</p>
                    <p className="text-[11px] text-brand-green-600">{categoryName} · ★ {MOCK_MATCHED_PRO.rating}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-ink">J${MOCK_MATCHED_PRO.price}</span>
              </div>
              <div className="rounded-lg bg-panel-muted p-2.5 text-xs text-ink-faint">
                No charge yet — you&apos;ll only pay a 20% deposit once they accept.
              </div>
            </div>
          </WalkthroughCard>

          <WalkthroughCard step={3} title="Track & pay" url="ondemand.app/client/bookings/..." delay={0.24}>
            <div className="space-y-2.5 p-4">
              <StatusLine done label="Deposit paid" />
              <StatusLine done label="Provider on the way" />
              <StatusLine label="In progress" current />
            </div>
          </WalkthroughCard>
        </div>
      </div>
    </section>
  );
}

function WalkthroughCard({
  step,
  title,
  url,
  delay,
  children,
}: {
  step: number;
  title: string;
  url: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay }}
    >
      <p className="mb-3 flex items-center gap-2 text-sm font-medium text-white/80">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-green-400 text-[11px] font-semibold text-brand-blue-900">
          {step}
        </span>
        {title}
      </p>
      <div className="overflow-hidden rounded-2xl border border-hairline bg-panel shadow-2xl shadow-black/20">
        <div className="flex items-center gap-1.5 bg-panel-subtle px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 truncate text-xs text-ink-faint">{url}</span>
        </div>
        {children}
      </div>
    </motion.div>
  );
}

function StatusLine({ label, done, current }: { label: string; done?: boolean; current?: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-xs ${done ? "text-emerald-700" : current ? "font-medium text-brand-blue-700" : "text-ink-faint"}`}>
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-full ${
          done ? "bg-emerald-100" : current ? "bg-brand-blue-100" : "bg-panel-subtle"
        }`}
      >
        {done ? <Check className="h-2.5 w-2.5" /> : current ? <span className="h-1.5 w-1.5 rounded-full bg-brand-blue-600" /> : null}
      </span>
      {label}
    </div>
  );
}
