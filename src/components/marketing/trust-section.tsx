"use client";

import { motion } from "motion/react";
import { ShieldCheck, Lock, MessageCircle } from "lucide-react";
import { ImmersiveSection } from "./immersive-section";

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
    <ImmersiveSection
      photoSrc="https://images.unsplash.com/photo-1615906655593-ad0386982a0f?q=80&w=2400&auto=format&fit=crop"
      photoAlt="A mechanic working under the hood of a vehicle"
      overlay="bg-[linear-gradient(180deg,rgba(10,20,45,0.93)_0%,rgba(15,31,77,0.9)_100%)]"
      className="py-24"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {POINTS.map((point, index) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="rounded-3xl border border-white/10 bg-white/95 p-7 shadow-2xl shadow-black/20 backdrop-blur"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-green-100 text-brand-green-600">
                <point.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-brand-ink">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">{point.copy}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </ImmersiveSection>
  );
}
