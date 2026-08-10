"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { PARISH_COORDINATES } from "@/lib/parish-coordinates";
import { MAP_COLORS } from "@/lib/map-colors";

interface ParishActivityMapProps {
  data: { parish: string; value: number }[];
  valueLabel: string;
  className?: string;
}

const JAMAICA_CENTER: [number, number] = [18.15, -77.3];

function formatParishName(parish: string): string {
  return parish
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function ParishActivityMap({ data, valueLabel, className = "" }: ParishActivityMapProps) {
  const valueByParish = new Map(data.map((point) => [point.parish, point.value]));
  const maxValue = Math.max(...data.map((point) => point.value), 1);

  return (
    <MapContainer
      center={JAMAICA_CENTER}
      zoom={8}
      scrollWheelZoom={false}
      className={`h-72 w-full rounded-xl ${className}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {Object.entries(PARISH_COORDINATES).map(([parish, position]) => {
        const value = valueByParish.get(parish) ?? 0;
        const radius = value === 0 ? 4 : 6 + Math.sqrt(value / maxValue) * 18;

        return (
          <CircleMarker
            key={parish}
            center={position}
            radius={radius}
            pathOptions={{
              color: MAP_COLORS.brandBlue600,
              fillColor: MAP_COLORS.brandBlue500,
              fillOpacity: value === 0 ? 0.12 : 0.5,
              weight: 1.5,
            }}
          >
            <Popup>
              <span className="font-medium">{formatParishName(parish)}</span>: {value} {valueLabel}
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
