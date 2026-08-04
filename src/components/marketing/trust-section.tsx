"use client";

import { motion } from "motion/react";
import { ShieldCheck, Lock, MessageCircle } from "lucide-react";

const POINTS = [
  {
    icon: ShieldCheck,
    title: "Verified & vetted",
    copy: "Every provider submits government ID plus certification or a portfolio, reviewed by our team before they go live.",
  },
  {
    icon: Lock,
    title: "Secure payments",
    copy: "Card payments run through Stripe — your details never touch our servers. Pay a 20% deposit, the rest on completion.",
  },
  {
    icon: MessageCircle,
    title: "Real-time updates",
    copy: "Chat directly with your provider and track every step: accepted, on the way, in progress, completed.",
  },
];

export function TrustSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 sm:px-10">
      <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
        {POINTS.map((point, index) => (
          <motion.div
            key={point.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-green-100 text-brand-green-600">
              <point.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-brand-ink">{point.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">{point.copy}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
