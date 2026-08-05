"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, type Variants } from "motion/react";
import { Star, ShieldCheck, Users } from "lucide-react";
import { MarketingNav } from "./marketing-nav";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero({ dashboardHref }: { dashboardHref: string | null }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-brand-ink">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1549923746-c502d488b3ea?q=80&w=2400&auto=format&fit=crop"
          alt="A service provider and client shaking hands, smiling"
          fill
          priority
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(115deg, rgba(15,31,77,0.94) 0%, rgba(29,78,216,0.82) 38%, rgba(16,185,129,0.55) 75%, rgba(52,211,153,0.35) 100%)",
          }}
        />
        <div className="bg-grain absolute inset-0" />
      </motion.div>

      <MarketingNav dashboardHref={dashboardHref} />

      <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-center px-6 pb-24 pt-32 sm:px-10">
        <motion.p
          initial="hidden"
          animate="show"
          custom={0}
          variants={fadeUp}
          className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-brand-green-100 backdrop-blur-md"
        >
          Kingston &amp; St. Andrew
        </motion.p>

        <motion.h1
          initial="hidden"
          animate="show"
          custom={0.1}
          variants={fadeUp}
          className="font-display max-w-2xl text-balance text-5xl font-medium leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          Trusted trades,{" "}
          <span className="text-brand-green-400">on your terms.</span>
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="show"
          custom={0.25}
          variants={fadeUp}
          className="mt-6 max-w-lg text-lg text-white/80"
        >
          Book verified plumbers, electricians, masons, and more — with
          upfront pricing, secure deposits, and a provider you can actually
          trust in your home.
        </motion.p>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.4}
          variants={fadeUp}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Link
            href={dashboardHref ?? "/login"}
            className="rounded-full bg-brand-green-500 px-7 py-3.5 text-sm font-semibold text-brand-ink shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition hover:bg-brand-green-400"
          >
            {dashboardHref ? "Go to Dashboard" : "Get started"}
          </Link>
          <Link
            href={dashboardHref ?? "/login"}
            className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {dashboardHref ? "Back to browsing" : "Browse services"}
          </Link>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.55}
          variants={fadeUp}
          className="mt-16 flex w-fit flex-wrap gap-6 rounded-2xl border border-white/15 bg-white/10 px-6 py-5 backdrop-blur-xl sm:gap-10"
        >
          <Stat icon={<Star className="h-4 w-4 fill-brand-green-400 text-brand-green-400" />} value="4.8★" label="avg. rating" />
          <Stat icon={<ShieldCheck className="h-4 w-4 text-brand-green-400" />} value="Verified" label="ID + certification" />
          <Stat icon={<Users className="h-4 w-4 text-brand-green-400" />} value="8+" label="trade categories" />
        </motion.div>
      </div>
    </section>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">{icon}</span>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-white">{value}</p>
        <p className="text-xs text-white/60">{label}</p>
      </div>
    </div>
  );
}
