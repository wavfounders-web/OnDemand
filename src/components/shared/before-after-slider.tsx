"use client";

import { useState } from "react";
import Image from "next/image";

import { Input } from "@/components/ui/input";
interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
}

export function BeforeAfterSlider({ beforeUrl, afterUrl }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative aspect-video w-full select-none overflow-hidden rounded-xl bg-panel-subtle">
      <Image src={afterUrl} alt="After" fill sizes="600px" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <Image src={beforeUrl} alt="Before" fill sizes="600px" className="object-cover" />
      </div>

      <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
        Before
      </span>
      <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
        After
      </span>

      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-panel shadow" style={{ left: `${position}%` }} />

      <Input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        aria-label="Drag to compare before and after photos"
      />
    </div>
  );
}
