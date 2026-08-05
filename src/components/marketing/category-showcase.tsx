"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Wrench, Zap, Hammer, Ruler, Snowflake, Trees, Flame, SprayCan, ArrowUpRight } from "lucide-react";
import { ImmersiveSection } from "./immersive-section";

const CATEGORIES = [
  { name: "Plumbing", icon: Wrench },
  { name: "Electrical", icon: Zap },
  { name: "Masonry", icon: Hammer },
  { name: "Carpentry", icon: Ruler },
  { name: "AC & Refrigeration", icon: Snowflake },
  { name: "Landscaping", icon: Trees },
  { name: "Welding", icon: Flame },
  { name: "Cleaning", icon: SprayCan },
];

export function CategoryShowcase() {
  return (
    <ImmersiveSection
      photoSrc="https://images.unsplash.com/photo-1679797850019-3d0d8659a695?q=80&w=2400&auto=format&fit=crop"
      photoAlt="A carpenter shaping a piece of wood"
      overlay="bg-[linear-gradient(160deg,rgba(15,31,77,0.95)_0%,rgba(15,31,77,0.9)_50%,rgba(5,150,105,0.45)_100%)]"
      className="py-24"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-400">
              Every trade, one app
            </p>
            <h2 className="font-display mt-3 max-w-lg text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Whatever the job, there&apos;s a verified pro for it.
            </h2>
          </div>
          <Link
            href="/login"
            className="group flex items-center gap-1.5 text-sm font-semibold text-brand-green-400 transition hover:text-brand-green-100"
          >
            See all categories
            <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Link
                href="/login"
                className="group flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-brand-green-400/40 hover:bg-white/[0.08]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-brand-green-400 transition group-hover:bg-brand-green-400 group-hover:text-brand-blue-900">
                  <category.icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-medium text-white">{category.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </ImmersiveSection>
  );
}
