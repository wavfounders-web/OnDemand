"use client";

import dynamic from "next/dynamic";

const ParishActivityMap = dynamic(() => import("./parish-activity-map").then((mod) => mod.ParishActivityMap), {
  ssr: false,
  loading: () => <div className="h-72 w-full animate-pulse rounded-xl bg-panel-subtle" />,
});

export { ParishActivityMap };
