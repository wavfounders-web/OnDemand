"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";

interface ImmersiveSectionProps {
  photoSrc: string;
  photoAlt: string;
  overlay: string;
  as?: "section" | "div";
  className?: string;
  children: ReactNode;
}

/**
 * Full-bleed photo backdrop with scroll-linked parallax: the image drifts at a
 * different rate than the page scroll, so every section feels connected to the
 * same continuous scene rather than a stack of static blocks.
 */
export function ImmersiveSection({ photoSrc, photoAlt, overlay, className = "", children }: ImmersiveSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.15, 1.3]);

  return (
    <section ref={ref} className={`relative isolate overflow-hidden ${className}`}>
      <motion.div style={{ y, scale }} className="absolute inset-0 -z-20">
        <Image src={photoSrc} alt={photoAlt} fill className="object-cover" />
      </motion.div>
      <div className={`absolute inset-0 -z-10 ${overlay}`} />
      {children}
    </section>
  );
}
