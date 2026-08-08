"use client";

import dynamic from "next/dynamic";

const ParishMap = dynamic(() => import("./parish-map").then((mod) => mod.ParishMap), {
  ssr: false,
  loading: () => <div className="h-48 w-full animate-pulse rounded-xl bg-panel-subtle" />,
});

export { ParishMap };
