"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_VISUALS } from "@/lib/category-visuals";
import { slugify } from "@/lib/slugify";

const CATEGORIES = Object.entries(CATEGORY_VISUALS).map(([name, visual]) => ({ name, ...visual }));

export function CategoryShowcase() {
  return (
    <section className="bg-brand-blue-900 py-24">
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
            href="/services"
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
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
            >
              <Link
                href={`/services/${slugify(category.name)}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 transition hover:border-brand-green-400/50"
              >
                <Image
                  src={category.photo}
                  alt={`A professional providing ${category.name.toLowerCase()} services`}
                  fill
                  className="object-cover transition duration-500 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,31,77,0.15)_0%,rgba(10,20,45,0.55)_55%,rgba(10,20,45,0.95)_100%)]" />

                <div className="relative p-4 sm:p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-brand-green-400 backdrop-blur transition group-hover:bg-brand-green-400 group-hover:text-brand-blue-900">
                    <category.icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-white">{category.name}</p>
                  <p className="mt-1 text-xs leading-snug text-white/70">{category.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
