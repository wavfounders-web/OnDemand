"use client";

import { motion } from "motion/react";
import { Search, HandCoins, CheckCircle2 } from "lucide-react";
import { ImmersiveSection } from "./immersive-section";

const STEPS = [
  {
    icon: Search,
    title: "Describe the job",
    copy: "Tell us what you need in your own words, and we match you with the best available verified pro automatically.",
  },
  {
    icon: HandCoins,
    title: "Book with a small deposit",
    copy: "Once your matched pro accepts, secure it with a 20% deposit. The rest is due only when the job's done.",
  },
  {
    icon: CheckCircle2,
    title: "Job done, verified",
    copy: "Track status in real time, chat directly with your provider, then pay the balance and leave a review.",
  },
];

export function HowItWorks() {
  return (
    <ImmersiveSection
      photoSrc="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2400&auto=format&fit=crop"
      photoAlt="An electrician at work on wiring"
      overlay="bg-[linear-gradient(180deg,rgba(15,31,77,0.92)_0%,rgba(15,31,77,0.88)_60%,rgba(15,31,77,0.95)_100%)]"
      className="py-28"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-400">
            How it works
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
            From request to finished job, in three steps.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.12 }}
              className="relative rounded-3xl border border-white/10 bg-white/95 p-8 shadow-2xl shadow-black/20 backdrop-blur"
            >
              <span className="font-display text-5xl font-medium text-brand-blue-100">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue-50 text-brand-blue-600">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-brand-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-faint">{step.copy}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </ImmersiveSection>
  );
}
