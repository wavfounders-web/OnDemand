import { Wrench, Zap, Hammer, Ruler, Snowflake, Trees, Flame, SprayCan, type LucideIcon } from "lucide-react";

export interface CategoryVisual {
  icon: LucideIcon;
  description: string;
  photo: string;
}

/** Keyed by ServiceCategory.name (categories carry no imagery of their own in the DB). */
export const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  Plumbing: {
    icon: Wrench,
    description: "Leak repairs, pipe installs, and drainage — fixed right the first time.",
    photo: "https://images.unsplash.com/photo-1676210133055-eab6ef033ce3?q=80&w=1200&auto=format&fit=crop",
  },
  Electrical: {
    icon: Zap,
    description: "Wiring, panel upgrades, and troubleshooting from licensed electricians.",
    photo: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1200&auto=format&fit=crop",
  },
  Masonry: {
    icon: Hammer,
    description: "Block work, tiling, and finishing for lasting structural repairs.",
    photo: "https://images.unsplash.com/photo-1637986793694-951832cc52c5?q=80&w=1200&auto=format&fit=crop",
  },
  Carpentry: {
    icon: Ruler,
    description: "Custom furniture, cabinetry, and structural woodwork.",
    photo: "https://images.unsplash.com/photo-1679797850019-3d0d8659a695?q=80&w=1200&auto=format&fit=crop",
  },
  "AC & Refrigeration": {
    icon: Snowflake,
    description: "Installation, servicing, and repair to keep you cool.",
    photo: "https://images.unsplash.com/photo-1642749776312-aa42ce20c9f5?q=80&w=1200&auto=format&fit=crop",
  },
  Landscaping: {
    icon: Trees,
    description: "Lawn care, garden design, and yard cleanups.",
    photo: "https://images.unsplash.com/photo-1734303023491-db8037a21f09?q=80&w=1200&auto=format&fit=crop",
  },
  Welding: {
    icon: Flame,
    description: "Gates, grilles, and structural welding built to last.",
    photo: "https://images.unsplash.com/photo-1466779561253-0a08336ba2ab?q=80&w=1200&auto=format&fit=crop",
  },
  Cleaning: {
    icon: SprayCan,
    description: "Residential and post-construction deep cleaning.",
    photo: "https://images.unsplash.com/photo-1740657254989-42fe9c3b8cce?q=80&w=1200&auto=format&fit=crop",
  },
};
