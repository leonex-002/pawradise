"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup } from "leaflet.markercluster";
import "@/styles/leaflet-custom.css";
import {
  AZERBAIJAN_BOUNDS,
  AZERBAIJAN_MAX_BOUNDS,
  NAKHCHIVAN_BOUNDS,
} from "@/lib/geo/azerbaijan";
import {
  MARKER_META,
  type MapMarkerItem,
  type MapMarkerType,
} from "@/lib/data/map";
import type { EconomicRegion } from "@/types/animal";

interface RegionFeatureProperties {
  region_id: string;
  name_az: string;
  district_count: number;
}

interface DistrictFeatureProperties {
  district_id: string;
  region_id: string;
  name_az: string;
  region_name_az: string;
}

interface LeafletMapCanvasProps {
  markers: MapMarkerItem[];
  regions: EconomicRegion[];
  selectedRegionId: string;
  selectedDistrictId: string;
  highlightedMarkerId: string | null;
  regionCounts: Record<string, number>;
  onSelectRegion: (regionId: string) => void;
  onSelectDistrict: (districtId: string) => void;
  onResetView: () => void;
}

function getPinGlyph(type: MapMarkerType): string {
  switch (type) {
    case "urgent":
      return '<path d="M12 7v5m0 3.2h.01" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>';
    case "shelter":
      return '<path d="M7.5 11.5L12 7.5l4.5 4M9 11v4.5h6V11" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    case "lost":
      return '<circle cx="11.2" cy="10.8" r="2.8" stroke="#fff" stroke-width="1.8" fill="none"/><path d="M13.5 13.2l2.3 2.3" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
    case "foster":
      return '<path d="M12 15.2s-3.8-2.3-3.8-4.7a2.1 2.1 0 013.8-1.2 2.1 2.1 0 013.8 1.2c0 2.4-3.8 4.7-3.8 4.7z" fill="#fff"/>';
    default:
      return '<circle cx="9.6" cy="9.4" r="1.1" fill="#fff"/><circle cx="12" cy="8.2" r="1.1" fill="#fff"/><circle cx="14.4" cy="9.4" r="1.1" fill="#fff"/><ellipse cx="12" cy="12.6" rx="2.7" ry="2.1" fill="#fff"/>';
  }
}

function createMarkerDivIcon(type: MapMarkerType, highlighted: boolean): L.DivIcon {
  const color = MARKER_META[type].color;
  const glyph = getPinGlyph(type);

  return L.divIcon({
    className: "paw-svg-pin",
    iconSize: [36, 44],
    iconAnchor: [18, 42],
    popupAnchor: [0, -38],
    html: `<div class="paw-pin-wrap ${highlighted ? "is-highlighted" : ""}">
      <svg width="36" height="44" viewBox="0 0 36 44" fill="none" aria-hidden="true">
        <path d="M18 2C9.7 2 3 8.7 3 17c0 10.7 15 24.5 15 24.5S33 27.7 33 17C33 8.7 26.3 2 18 2z" fill="${color}" stroke="#FFFFFF" stroke-width="2.5"/>
        <g transform="translate(6, 5)">${glyph}</g>
      </svg>
    </div>`,
  });
}

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildPopupHtml(marker: MapMarkerItem): string {
  const meta = MARKER_META[marker.markerType];
  const photoHtml = marker.photoUrl
    ? `<div style="position:relative;height:124px;width:100%;overflow:hidden;background:#DDEFE4;">
         <img src="${escapeHtml(marker.photoUrl)}" alt="${escapeHtml(marker.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />
         <span style="position:absolute;top:8px;left:8px;background:${meta.color};color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;">${escapeHtml(marker.statusLabel)}</span>
         ${marker.isDemo ? '<span style="position:absolute;bottom:8px;left:8px;background:#F4A261;color:#222;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;">DEMO</span>' : ""}
       </div>`
    : `<div style="padding:12px 14px 4px;display:flex;gap:6px;flex-wrap:wrap;">
         <span style="background:${meta.color};color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;">${escapeHtml(marker.statusLabel)}</span>
         ${marker.isDemo ? '<span style="background:#F4A261;color:#222;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;">DEMO</span>' : ""}
       </div>`;

  const privacyNote =
    marker.privacyRadiusMeters > 0
      ? `<p style="margin:6px 0 0;font-size:11px;opacity:0.75;">~1.5 km təxmini yerləşmə (dəqiq ünvan gizlidir)</p>`
      : `<p style="margin:6px 0 0;font-size:11px;opacity:0.75;">İctimai sığınacaq məntəqəsi</p>`;

  return `<div>
    ${photoHtml}
    <div style="padding:12px 14px 14px;">
      <h3 style="margin:0;font-size:16px;font-weight:700;line-height:1.25;">${escapeHtml(marker.title)}</h3>
      <p style="margin:4px 0 0;font-size:12px;opacity:0.8;">${escapeHtml(marker.subtitle)}</p>
      <p style="margin:6px 0 0;font-size:12px;font-weight:600;color:${meta.color};">${escapeHtml(marker.regionName)}, ${escapeHtml(marker.districtName)}</p>
      ${privacyNote}
      <a href="${escapeHtml(marker.href)}" style="margin-top:10px;display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:36px;border-radius:999px;background:#245C46;color:#FFFFFF;font-size:12px;font-weight:700;text-decoration:none;">
        Ətraflı bax →
      </a>
    </div>
  </div>`;
}

function getChoroplethOpacity(count: number): number {
  if (count >= 6) return 0.34;
  if (count >= 3) return 0.24;
  if (count >= 1) return 0.15;
  return 0.06;
}

export function LeafletMapCanvas({
  markers,
  regions,
  selectedRegionId,
  selectedDistrictId,
  highlightedMarkerId,
  regionCounts,
  onSelectRegion,
  onSelectDistrict,
  onResetView,
}: LeafletMapCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const regionsLayerRef = React.useRef<L.GeoJSON | null>(null);
  const districtsLayerRef = React.useRef<L.GeoJSON | null>(null);
  const clusterLayerRef = React.useRef<L.Layer | null>(null);
  const privacyCircleRef = React.useRef<L.Circle | null>(null);
  const markerLookupRef = React.useRef<Map<string, { marker: L.Marker; item: MapMarkerItem }>>(
    new Map()
  );

  const [regionsGeo, setRegionsGeo] =
    React.useState<GeoJSON.FeatureCollection | null>(null);
  const [districtsGeo, setDistrictsGeo] =
    React.useState<GeoJSON.FeatureCollection | null>(null);
  const [wheelActive, setWheelActive] = React.useState(false);

  // GeoJSON fayllarını yüklə (14 iqtisadi rayon + 74 inzibati vahid)
  React.useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/geo/economic-regions.geojson").then((r) => r.json()),
      fetch("/geo/districts.geojson").then((r) => r.json()),
    ])
      .then(([regData, distData]) => {
        if (!active) return;
        setRegionsGeo(regData as GeoJSON.FeatureCollection);
        setDistrictsGeo(distData as GeoJSON.FeatureCollection);
      })
      .catch((err) => {
        console.error("GeoJSON yüklənmə xətası:", err);
      });
    return () => {
      active = false;
    };
  }, []);

  // Leaflet xəritə instansiyasını yarat (yalnız Azərbaycan sərhədləri)
  React.useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [40.25, 47.65],
      zoom: 7,
      minZoom: 6,
      maxZoom: 15,
      maxBounds: AZERBAIJAN_MAX_BOUNDS,
      maxBoundsViscosity: 1.0,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    map.fitBounds(AZERBAIJAN_BOUNDS, { padding: [18, 18] });

    // Scroll-wheel zoom yalnız xəritə fokusda/klikləndikdə aktiv olsun (Bölmə 2A.3)
    const enableWheel = () => {
      map.scrollWheelZoom.enable();
      setWheelActive(true);
    };
    const disableWheel = () => {
      map.scrollWheelZoom.disable();
      setWheelActive(false);
    };
    map.on("click", enableWheel);
    map.on("mouseout", disableWheel);

    mapRef.current = map;

    return () => {
      map.off("click", enableWheel);
      map.off("mouseout", disableWheel);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 14 İqtisadi rayon GeoJSON qatı (choropleth + kliklə seçim)
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map || !regionsGeo) return;

    if (regionsLayerRef.current) {
      regionsLayerRef.current.remove();
      regionsLayerRef.current = null;
    }

    const layer = L.geoJSON(regionsGeo, {
      style: (feature) => {
        const props = feature?.properties as RegionFeatureProperties | undefined;
        const regId = props?.region_id ?? "";
        const isSelected = regId === selectedRegionId;
        const count = regionCounts[regId] ?? 0;

        return {
          color: isSelected ? "#F4A261" : "#245C46",
          weight: isSelected ? 3 : 1.4,
          fillColor: "#245C46",
          fillOpacity: isSelected ? 0.22 : getChoroplethOpacity(count),
        };
      },
      onEachFeature: (feature, featureLayer) => {
        const props = feature.properties as RegionFeatureProperties;
        const count = regionCounts[props.region_id] ?? 0;

        featureLayer.bindTooltip(
          `${props.name_az} — ${count} aktiv nöqtə`,
          { sticky: true, className: "paw-region-tooltip" }
        );

        featureLayer.on("click", () => {
          onSelectRegion(props.region_id);
        });
      },
    });

    layer.addTo(map);
    regionsLayerRef.current = layer;
  }, [regionsGeo, selectedRegionId, regionCounts, onSelectRegion]);

  // Seçilmiş iqtisadi rayonun inzibati rayon sərhədləri (2-ci səviyyə)
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map || !districtsGeo) return;

    if (districtsLayerRef.current) {
      districtsLayerRef.current.remove();
      districtsLayerRef.current = null;
    }

    if (!selectedRegionId) return;

    const regionDistricts: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: districtsGeo.features.filter(
        (f) =>
          (f.properties as DistrictFeatureProperties | null)?.region_id ===
          selectedRegionId
      ),
    };

    const layer = L.geoJSON(regionDistricts, {
      style: (feature) => {
        const props = feature?.properties as DistrictFeatureProperties | undefined;
        const isSelected = props?.district_id === selectedDistrictId;
        return {
          color: isSelected ? "#C83E3B" : "#1B4A37",
          weight: isSelected ? 3 : 1.6,
          dashArray: isSelected ? undefined : "4 4",
          fillColor: isSelected ? "#F4A261" : "#6FCF97",
          fillOpacity: isSelected ? 0.28 : 0.1,
        };
      },
      onEachFeature: (feature, featureLayer) => {
        const props = feature.properties as DistrictFeatureProperties;
        featureLayer.bindTooltip(props.name_az, {
          sticky: true,
          className: "paw-region-tooltip",
        });
        featureLayer.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          onSelectDistrict(props.district_id);
        });
      },
    });

    layer.addTo(map);
    districtsLayerRef.current = layer;

    // Regiona və ya rayona hamar fokuslanma
    if (selectedDistrictId) {
      const targetRegion = regions.find((r) => r.id === selectedRegionId);
      const targetDistrict = targetRegion?.districts.find(
        (d) => d.id === selectedDistrictId
      );
      if (targetDistrict) {
        map.flyTo([targetDistrict.approxLat, targetDistrict.approxLng], 11, {
          duration: 0.7,
        });
        return;
      }
    }

    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.flyToBounds(bounds, { padding: [28, 28], maxZoom: 10, duration: 0.7 });
    }
  }, [
    districtsGeo,
    selectedRegionId,
    selectedDistrictId,
    regions,
    onSelectDistrict,
  ]);

  // Marker Clustering (leaflet.markercluster v2 ESM — dominant status rəngli cluster + xüsusi SVG pinlər)
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (clusterLayerRef.current) {
      map.removeLayer(clusterLayerRef.current);
      clusterLayerRef.current = null;
    }
    markerLookupRef.current.clear();

    const clusterGroup = new MarkerClusterGroup({
      maxClusterRadius: 46,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (cluster) => {
        const childMarkers = cluster.getAllChildMarkers();
        const counts: Record<MapMarkerType, number> = {
          urgent: 0,
          lost: 0,
          foster: 0,
          shelter: 0,
          available: 0,
        };

        for (const child of childMarkers) {
          const t = (child.options as { title?: string }).title as
            | MapMarkerType
            | undefined;
          if (t && t in counts) {
            counts[t] += 1;
          }
        }

        // Dominant rəng (təcili varsa qırmızı prioritetli, əks halda ən çox olan)
        let dominant: MapMarkerType = "available";
        if (counts.urgent > 0) {
          dominant = "urgent";
        } else {
          let maxCount = -1;
          (Object.keys(counts) as MapMarkerType[]).forEach((k) => {
            if (counts[k] > maxCount) {
              maxCount = counts[k];
              dominant = k;
            }
          });
        }

        const color = MARKER_META[dominant].color;
        const count = cluster.getChildCount();

        return L.divIcon({
          className: "paw-cluster-icon",
          iconSize: [44, 44],
          html: `<div class="paw-cluster-bubble" style="background:${color};">${count}</div>`,
        });
      },
    });

    for (const item of markers) {
      const m = L.marker([item.lat, item.lng], {
        icon: createMarkerDivIcon(item.markerType, item.id === highlightedMarkerId),
        title: item.markerType,
        alt: `${item.title} — ${item.statusLabel}, ${item.regionName}`,
        keyboard: true,
      });

      m.bindPopup(buildPopupHtml(item), { maxWidth: 260 });

      m.on("popupopen", () => {
        if (privacyCircleRef.current) {
          privacyCircleRef.current.remove();
          privacyCircleRef.current = null;
        }
        if (item.privacyRadiusMeters > 0) {
          privacyCircleRef.current = L.circle([item.lat, item.lng], {
            radius: item.privacyRadiusMeters,
            color: MARKER_META[item.markerType].color,
            weight: 1.5,
            fillColor: MARKER_META[item.markerType].color,
            fillOpacity: 0.14,
          }).addTo(map);
        }
      });

      m.on("popupclose", () => {
        if (privacyCircleRef.current) {
          privacyCircleRef.current.remove();
          privacyCircleRef.current = null;
        }
      });

      clusterGroup.addLayer(m);
      markerLookupRef.current.set(item.id, { marker: m, item });
    }

    const layer = clusterGroup as unknown as L.Layer;
    map.addLayer(layer);
    clusterLayerRef.current = layer;
  }, [markers, highlightedMarkerId]);

  // Siyahıdan hover edildikdə xəritədəki markeri və təxmini dairəni vurğula
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (privacyCircleRef.current) {
      privacyCircleRef.current.remove();
      privacyCircleRef.current = null;
    }

    if (!highlightedMarkerId) return;
    const entry = markerLookupRef.current.get(highlightedMarkerId);
    if (!entry) return;

    if (entry.item.privacyRadiusMeters > 0) {
      privacyCircleRef.current = L.circle([entry.item.lat, entry.item.lng], {
        radius: entry.item.privacyRadiusMeters,
        color: MARKER_META[entry.item.markerType].color,
        weight: 2,
        fillColor: MARKER_META[entry.item.markerType].color,
        fillOpacity: 0.18,
      }).addTo(map);
    }
  }, [highlightedMarkerId]);

  const flyToAzerbaijan = () => {
    onResetView();
    mapRef.current?.flyToBounds(AZERBAIJAN_BOUNDS, {
      padding: [18, 18],
      duration: 0.7,
    });
  };

  const flyToNakhchivan = () => {
    onSelectRegion("naxcivan");
    mapRef.current?.flyToBounds(NAKHCHIVAN_BOUNDS, {
      padding: [20, 20],
      duration: 0.75,
    });
  };

  return (
    <div className="relative h-[520px] lg:h-[650px] w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] shadow-[var(--shadow-soft)]">
      <div
        ref={containerRef}
        className="paw-leaflet-container h-full w-full"
        aria-label="Azərbaycan interaktiv heyvan xəritəsi"
      />

      {/* Sürətli xəritə düymələri: Bütün Azərbaycan + Naxçıvan qısa yolu */}
      <div className="pointer-events-auto absolute right-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={flyToAzerbaijan}
          className="min-h-[40px] rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-3.5 py-1.5 text-xs font-bold text-[var(--text)] shadow-sm backdrop-blur-xs hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
        >
          Bütün Azərbaycan
        </button>
        <button
          type="button"
          onClick={flyToNakhchivan}
          className="min-h-[40px] rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-xs font-bold text-white dark:text-[#121A16] shadow-sm hover:bg-[var(--primary-hover)] cursor-pointer"
        >
          Naxçıvan
        </button>
      </div>

      {/* Scroll zoom ipucu */}
      <div className="pointer-events-none absolute bottom-8 left-3 z-[400] hidden sm:block">
        <span className="rounded-full bg-[var(--surface)]/90 px-3 py-1 text-[11px] font-medium text-[var(--text-muted)] shadow-xs border border-[var(--border)]">
          {wheelActive
            ? "Yaxınlaşdırma aktivdir (scroll)"
            : "Yaxınlaşdırmaq üçün xəritəyə klikləyin"}
        </span>
      </div>
    </div>
  );
}
