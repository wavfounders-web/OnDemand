"use client";

import { useMemo } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { PARISH_COORDINATES } from "@/lib/parish-coordinates";

const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface AddressMapPickerProps {
  position: { lat: number; lng: number } | null;
  defaultParish: string;
  onPositionChange: (position: { lat: number; lng: number }) => void;
}

function ClickToPlace({ onPositionChange }: { onPositionChange: (position: { lat: number; lng: number }) => void }) {
  useMapEvents({
    click(event) {
      onPositionChange({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

export function AddressMapPicker({ position, defaultParish, onPositionChange }: AddressMapPickerProps) {
  const fallbackCenter = useMemo((): [number, number] => {
    const [lat, lng] = PARISH_COORDINATES[defaultParish] ?? PARISH_COORDINATES.KINGSTON;
    return [lat, lng];
  }, [defaultParish]);
  const center = position ? ([position.lat, position.lng] as [number, number]) : fallbackCenter;

  return (
    <div className="overflow-hidden rounded-lg border border-hairline-strong">
      <MapContainer center={center} zoom={position ? 15 : 11} scrollWheelZoom={false} className="h-64 w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPlace onPositionChange={onPositionChange} />
        {position ? (
          <Marker
            position={[position.lat, position.lng]}
            icon={markerIcon}
            draggable
            eventHandlers={{
              dragend: (event) => {
                const marker = event.target as L.Marker;
                const latlng = marker.getLatLng();
                onPositionChange({ lat: latlng.lat, lng: latlng.lng });
              },
            }}
          />
        ) : null}
      </MapContainer>
      <p className="bg-panel-muted px-3 py-2 text-xs text-ink-faint">
        {position ? "Drag the pin or tap the map to fine-tune your location." : "Tap the map to drop a pin at your address."}
      </p>
    </div>
  );
}
