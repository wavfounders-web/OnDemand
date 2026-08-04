"use client";

import { motion } from "motion/react";
import { Search, HandCoins, CheckCircle2 } from "lucide-react";
import { DecorativeBlobs } from "./decorative-blobs";

const STEPS = [
  {
    icon: Search,
    title: "Find your pro",
    copy: "Browse verified providers by trade and parish, compare ratings, and see upfront pricing before you book.",
  },
  {
    icon: HandCoins,
    title: "Book with a small deposit",
    copy: "Send a request, and once accepted, secure it with a 20% deposit — the rest is due only when the job's done.",
  },
  {
    icon: CheckCircle2,
    title: "Job done, verified",
    copy: "Track status in real time, chat directly with your provider, then pay the balance and leave a review.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-24 sm:px-10">
      <DecorativeBlobs variant="light" />
      <div className="mb-14 max-w-xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-600">
          How it works
        </p>
        <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-brand-ink sm:text-4xl">
          From request to finished job, in three steps.
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: index * 0.12 }}
            className="relative rounded-3xl border border-brand-blue-100 bg-white p-8 shadow-[0_1px_0_rgba(0,0,0,0.02)]"
          >
            <span className="font-display text-5xl font-medium text-brand-blue-100">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="mt-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue-50 text-brand-blue-600">
              <step.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-brand-ink">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">{step.copy}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
