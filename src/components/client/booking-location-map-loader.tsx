"use client";

import dynamic from "next/dynamic";

const BookingLocationMap = dynamic(
  () => import("./booking-location-map").then((mod) => mod.BookingLocationMap),
  { ssr: false, loading: () => <div className="h-56 w-full animate-pulse rounded-xl bg-panel-subtle" /> }
);

export { BookingLocationMap };
