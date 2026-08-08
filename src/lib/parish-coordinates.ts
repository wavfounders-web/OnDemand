export const PARISH_COORDINATES: Record<string, [number, number]> = {
  KINGSTON: [17.9712, -76.7936],
  ST_ANDREW: [18.0387, -76.7613],
  ST_CATHERINE: [17.9909, -76.8877],
  CLARENDON: [17.9667, -77.2412],
  MANCHESTER: [18.0456, -77.5058],
  ST_ELIZABETH: [18.0225, -77.7595],
  WESTMORELAND: [18.2184, -78.1548],
  HANOVER: [18.4177, -78.1306],
  ST_JAMES: [18.4762, -77.92],
  TRELAWNY: [18.4569, -77.6289],
  ST_ANN: [18.4351, -77.1974],
  ST_MARY: [18.3688, -76.9092],
  PORTLAND: [18.1798, -76.4589],
  ST_THOMAS: [17.8887, -76.3467],
};

function haversineDistanceKm(a: [number, number], b: [number, number]): number {
  const EARTH_RADIUS_KM = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const [lat1, lon1] = a;
  const [lat2, lon2] = b;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * sinDLon * sinDLon;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Coarse "which parish is this GPS point closest to" using real distance to each
 * parish's center coordinate — not a geocoding API (we don't have one), so this
 * is approximate near parish borders, but it's a real calculation, not a guess.
 */
export function nearestParish(latitude: number, longitude: number): string {
  let closest = "KINGSTON";
  let closestDistance = Infinity;

  for (const [parish, coordinates] of Object.entries(PARISH_COORDINATES)) {
    const distance = haversineDistanceKm([latitude, longitude], coordinates);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = parish;
    }
  }

  return closest;
}
