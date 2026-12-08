"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  AZERBAIJAN_MAX_BOUNDS,
  approximateCoordinate,
  isWithinAzerbaijanBbox,
} from "@/lib/geo/azerbaijan";

interface AzerbaijanLocationPickerProps {
  lat: number;
  lng: number;
  onChange: (coords: { lat: number; lng: number }) => void;
  onOutOfBounds?: () => void;
}

export default function AzerbaijanLocationPicker({
  lat,
  lng,
  onChange,
  onOutOfBounds,
}: AzerbaijanLocationPickerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const markerRef = React.useRef<L.CircleMarker | null>(null);
  const privacyCircleRef = React.useRef<L.Circle | null>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [lat, lng],
      zoom: 11,
      minZoom: 6,
      maxZoom: 15,
      maxBounds: AZERBAIJAN_MAX_BOUNDS,
      maxBoundsViscosity: 1.0,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const privacyCircle = L.circle([lat, lng], {
      radius: 1500,
      color: "#245C46",
      fillColor: "#245C46",
      fillOpacity: 0.14,
      weight: 1.5,
      dashArray: "4 4",
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 9,
      color: "#FFFFFF",
      fillColor: "#F4A261",
      fillOpacity: 1,
      weight: 3,
    }).addTo(map);

    map.on("click", (event: L.LeafletMouseEvent) => {
      const clickedLat = event.latlng.lat;
      const clickedLng = event.latlng.lng;
      if (!isWithinAzerbaijanBbox(clickedLat, clickedLng)) {
        onOutOfBounds?.();
        return;
      }
      const approx = approximateCoordinate(clickedLat, clickedLng);
      onChange(approx);
    });

    mapRef.current = map;
    markerRef.current = marker;
    privacyCircleRef.current = privacyCircle;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      privacyCircleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!mapRef.current || !markerRef.current || !privacyCircleRef.current) {
      return;
    }
    markerRef.current.setLatLng([lat, lng]);
    privacyCircleRef.current.setLatLng([lat, lng]);
    mapRef.current.panTo([lat, lng], { animate: true });
  }, [lat, lng]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div
        ref={containerRef}
        className="h-[300px] w-full"
        aria-label="Azərbaycan xəritəsində təxmini yerləşmə seçicisi"
      />
    </div>
  );
}
