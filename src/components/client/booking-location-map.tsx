"use client";

import { MapContainer, TileLayer, Marker, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { PARISH_COORDINATES } from "@/lib/parish-coordinates";
import { MAP_COLORS } from "@/lib/map-colors";

const jobMarkerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function formatParishName(parish: string): string {
  return parish
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

interface BookingLocationMapProps {
  jobLatitude: number | null;
  jobLongitude: number | null;
  jobParish: string;
  providerName: string;
  providerParish: string | null;
}

export function BookingLocationMap({
  jobLatitude,
  jobLongitude,
  jobParish,
  providerName,
  providerParish,
}: BookingLocationMapProps) {
  const hasPreciseJobPin = jobLatitude !== null && jobLongitude !== null;
  const jobPosition: [number, number] = hasPreciseJobPin
    ? [jobLatitude as number, jobLongitude as number]
    : (PARISH_COORDINATES[jobParish] ?? PARISH_COORDINATES.KINGSTON);
  const providerPosition = providerParish ? PARISH_COORDINATES[providerParish] : null;

  return (
    <div className="overflow-hidden rounded-xl border border-hairline">
      <MapContainer center={jobPosition} zoom={hasPreciseJobPin ? 13 : 10} scrollWheelZoom={false} className="h-56 w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={jobPosition} icon={jobMarkerIcon}>
          <Popup>{hasPreciseJobPin ? "Job site" : `Job site (approximate, ${formatParishName(jobParish)})`}</Popup>
        </Marker>
        {providerPosition ? (
          <CircleMarker
            center={providerPosition}
            radius={14}
            pathOptions={{ color: MAP_COLORS.brandGreen600, fillColor: MAP_COLORS.brandGreen500, fillOpacity: 0.25, weight: 1.5 }}
          >
            <Popup>
              {providerName} is based in {formatParishName(providerParish as string)}
            </Popup>
          </CircleMarker>
        ) : null}
      </MapContainer>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-panel-muted px-3 py-2 text-xs text-ink-faint">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          {hasPreciseJobPin ? "Job site" : `Job site, approximate (${formatParishName(jobParish)})`}
        </span>
        {providerPosition ? (
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-green-500" />
            {providerName}&apos;s service area, {formatParishName(providerParish as string)}
          </span>
        ) : null}
      </div>
    </div>
  );
}
