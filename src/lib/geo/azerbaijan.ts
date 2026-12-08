export const AZERBAIJAN_BOUNDS: [[number, number], [number, number]] = [
  [38.34, 44.74],
  [41.95, 50.85],
];

export const AZERBAIJAN_MAX_BOUNDS: [[number, number], [number, number]] = [
  [38.05, 44.45],
  [42.15, 51.25],
];

export const NAKHCHIVAN_BOUNDS: [[number, number], [number, number]] = [
  [38.82, 44.76],
  [39.78, 46.16],
];

/**
 * Koordinatın Azərbaycan Respublikasının (Naxçıvan daxil) coğrafi hüdudlarında
 * olub-olmadığını yoxlayır (sürətli bbox + poliqon yoxlaması üçün köməkçi).
 */
export function isWithinAzerbaijanBbox(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return lat >= 38.35 && lat <= 41.95 && lng >= 44.75 && lng <= 50.85;
}

type Ring = number[][];

function isPointInRing(lng: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const pi = ring[i];
    const pj = ring[j];
    if (!pi || !pj) continue;
    const xi = pi[0] ?? 0;
    const yi = pi[1] ?? 0;
    const xj = pj[0] ?? 0;
    const yj = pj[1] ?? 0;

    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isPointInGeoJsonPolygons(
  lat: number,
  lng: number,
  geojson: {
    features: Array<{
      geometry: {
        type: string;
        coordinates: unknown;
      };
    }>;
  }
): boolean {
  if (!isWithinAzerbaijanBbox(lat, lng)) return false;

  for (const feature of geojson.features) {
    const { type, coordinates } = feature.geometry;
    if (type === "Polygon") {
      const rings = coordinates as Ring[];
      const outer = rings[0];
      if (outer && isPointInRing(lng, lat, outer)) {
        const inHole = rings.slice(1).some((hole) => isPointInRing(lng, lat, hole));
        if (!inHole) return true;
      }
    } else if (type === "MultiPolygon") {
      const polygons = coordinates as Ring[][];
      for (const rings of polygons) {
        const outer = rings[0];
        if (outer && isPointInRing(lng, lat, outer)) {
          const inHole = rings.slice(1).some((hole) => isPointInRing(lng, lat, hole));
          if (!inHole) return true;
        }
      }
    }
  }
  return false;
}

/**
 * Məxfilik qoruması: dəqiq nöqtəni ~1.5 km şəbəkəyə yuvarlaqlaşdırır.
 */
export function approximateCoordinate(lat: number, lng: number): {
  lat: number;
  lng: number;
} {
  const step = 0.015; // ~1.6 km
  return {
    lat: Number((Math.round(lat / step) * step).toFixed(4)),
    lng: Number((Math.round(lng / step) * step).toFixed(4)),
  };
}
