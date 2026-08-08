"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { ImmersiveSection } from "./immersive-section";

const BULLETS = [
  "Set your own schedule and prices",
  "No listing fees — keep what you earn",
  "Get paid weekly, straight to your bank account",
];

export function BecomeProviderTeaser() {
  return (
    <ImmersiveSection
      photoSrc="https://images.unsplash.com/photo-1679797850019-3d0d8659a695?q=80&w=2400&auto=format&fit=crop"
      photoAlt="A carpenter smiling while working on a project"
      overlay="bg-[linear-gradient(100deg,rgba(10,20,45,0.95)_0%,rgba(10,20,45,0.8)_50%,rgba(10,20,45,0.45)_100%)]"
      className="py-24"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="max-w-lg"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-400">
            For skilled professionals
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Got a trade? Start earning on your terms.
          </h2>
          <ul className="mt-6 space-y-3">
            {BULLETS.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-sm text-white/85">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-green-400" />
                {bullet}
              </li>
            ))}
          </ul>
          <Link
            href="/become-a-provider"
            className="mt-8 inline-block rounded-full bg-brand-green-500 px-7 py-3.5 text-sm font-semibold text-brand-ink shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition hover:bg-brand-green-400"
          >
            Learn how to get started
          </Link>
        </motion.div>
      </div>
    </ImmersiveSection>
  );
}
