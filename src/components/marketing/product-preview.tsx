"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Search, Star, MapPin, Check, Send, Sparkles } from "lucide-react";
import { ImmersiveSection } from "./immersive-section";

const MOCK_MATCHED_PROVIDER = {
  name: "Marcia Reid",
  trade: "Plumbing",
  rating: "4.8",
  price: "4,500",
  photo: "https://images.unsplash.com/photo-1618298363483-e31a31f1a1e2?q=80&w=200&auto=format&fit=crop",
};

export function ProductPreview() {
  return (
    <ImmersiveSection
      photoSrc="https://images.unsplash.com/photo-1676210133055-eab6ef033ce3?q=80&w=2400&auto=format&fit=crop"
      photoAlt="A plumber at work under a sink"
      overlay="bg-[linear-gradient(180deg,rgba(15,31,77,0.93)_0%,rgba(10,20,45,0.9)_100%)] backdrop-blur-[2px]"
      className="py-28"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 max-w-xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-400">
            See it in action
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
            One app, from first message to finished job.
          </h2>
        </motion.div>

        <div className="relative mx-auto max-w-3xl pb-10">
          {/* Main browser-style card: browse feed */}
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -3 }}
            whileInView={{ opacity: 1, y: 0, rotate: -2 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-hairline bg-panel p-2 shadow-2xl shadow-brand-blue-900/10"
          >
            <div className="flex items-center gap-1.5 rounded-t-xl bg-panel-subtle px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-ink-faint">ondemand.app/client/dashboard</span>
            </div>
            <div className="space-y-3 p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <div className="w-full rounded-full border border-hairline bg-panel-muted py-3 pl-10 pr-4 text-sm text-ink-faint">
                  My kitchen sink is leaking…
                </div>
              </div>

              <div className="flex items-center gap-1.5 rounded-lg bg-brand-green-100 px-3 py-2 text-xs font-medium text-brand-green-700">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Detected: Plumbing — matching you with the best available pro…
              </div>

              <div className="rounded-xl border border-hairline p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
                      <Image src={MOCK_MATCHED_PROVIDER.photo} alt={MOCK_MATCHED_PROVIDER.name} fill className="object-cover" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{MOCK_MATCHED_PROVIDER.name}</p>
                      <p className="text-xs text-brand-green-600">{MOCK_MATCHED_PROVIDER.trade} · Matched</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-panel-subtle px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {MOCK_MATCHED_PROVIDER.rating}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2 text-xs text-ink-faint">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> St. Andrew
                  </span>
                  <span className="font-semibold text-ink">J${MOCK_MATCHED_PROVIDER.price}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating card: booking status */}
          <motion.div
            initial={{ opacity: 0, y: 20, rotate: 6 }}
            whileInView={{ opacity: 1, y: 0, rotate: 4 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -bottom-8 -right-4 w-56 rounded-2xl border border-hairline bg-panel p-4 shadow-2xl shadow-brand-green-600/10 sm:-right-10 sm:w-64"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
              Booking status
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100">
                  <Check className="h-2.5 w-2.5" />
                </span>
                Deposit paid
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100">
                  <Check className="h-2.5 w-2.5" />
                </span>
                Provider on the way
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-brand-blue-700">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-blue-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-blue-600" />
                </span>
                In progress
              </div>
            </div>
          </motion.div>

          {/* Floating card: chat snippet */}
          <motion.div
            initial={{ opacity: 0, y: -20, rotate: -6 }}
            whileInView={{ opacity: 1, y: 0, rotate: -4 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -left-4 -top-8 w-48 rounded-2xl border border-hairline bg-panel p-3 shadow-2xl shadow-brand-blue-900/10 sm:-left-10 sm:w-56"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">Chat</p>
            <div className="rounded-lg bg-panel-subtle px-3 py-1.5 text-xs text-ink-soft">
              On my way, 15 mins out!
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-brand-blue-600 px-3 py-1.5 text-xs text-white">
              <Send className="h-3 w-3" /> Sounds good, thank you!
            </div>
          </motion.div>
        </div>
      </div>
    </ImmersiveSection>
  );
}
