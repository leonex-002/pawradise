-- Pawradise — Migrasiya 003: PostGIS Azərbaycan Sərhəd Yoxlaması və Təxmini Yerləşmə (~1.5 km)

CREATE TABLE IF NOT EXISTS public.azerbaijan_boundaries (
  id TEXT PRIMARY KEY,
  name_az TEXT NOT NULL,
  geom GEOMETRY(MultiPolygon, 4326) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_az_boundaries_geom ON public.azerbaijan_boundaries USING GIST(geom);

-- Azərbaycanın (əsas ərazi + Naxçıvan) qoruyucu sərhəd poliqonları (seed-də dəqiq GeoJSON ilə yenilənə bilər)
INSERT INTO public.azerbaijan_boundaries (id, name_az, geom)
VALUES (
  'azerbaijan_bbox_envelope',
  'Azərbaycan Respublikası (əsas ərazi və Naxçıvan)',
  ST_Multi(
    ST_Union(
      ST_MakeEnvelope(44.75, 38.80, 46.20, 39.80, 4326),
      ST_MakeEnvelope(45.00, 38.35, 50.85, 41.95, 4326)
    )
  )
)
ON CONFLICT (id) DO NOTHING;

-- Server tərəfində koordinatın Azərbaycan ərazisində olmasını yoxlayır
CREATE OR REPLACE FUNCTION public.is_within_azerbaijan(p_lat DOUBLE PRECISION, p_lng DOUBLE PRECISION)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SET search_path = public, extensions
AS $$
DECLARE
  pt GEOMETRY(Point, 4326);
BEGIN
  IF p_lat IS NULL OR p_lng IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Sürətli ilkin hüdud yoxlaması (Azərbaycan + Naxçıvan)
  IF p_lat < 38.35 OR p_lat > 41.95 OR p_lng < 44.75 OR p_lng > 50.85 THEN
    RETURN FALSE;
  END IF;

  pt := ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326);

  RETURN EXISTS (
    SELECT 1
    FROM public.azerbaijan_boundaries b
    WHERE ST_Within(pt, b.geom)
  );
END;
$$;

-- Məxfilik qoruması: dəqiq koordinatı ~1.5 km şəbəkəyə yuvarlaqlaşdırır
CREATE OR REPLACE FUNCTION public.enforce_azerbaijan_and_approximate_location()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, extensions
AS $$
DECLARE
  grid_step CONSTANT DOUBLE PRECISION := 0.015;
  snapped_lat DOUBLE PRECISION;
  snapped_lng DOUBLE PRECISION;
BEGIN
  IF NOT public.is_within_azerbaijan(NEW.approx_lat, NEW.approx_lng) THEN
    RAISE EXCEPTION 'Koordinatlar yalnız Azərbaycan Respublikasının ərazisi daxilində ola bilər (lat=%, lng=%).', NEW.approx_lat, NEW.approx_lng;
  END IF;

  snapped_lat := ROUND((ROUND(NEW.approx_lat / grid_step) * grid_step)::numeric, 4)::double precision;
  snapped_lng := ROUND((ROUND(NEW.approx_lng / grid_step) * grid_step)::numeric, 4)::double precision;

  NEW.approx_lat := snapped_lat;
  NEW.approx_lng := snapped_lng;
  NEW.approx_geom := ST_SetSRID(ST_MakePoint(snapped_lng, snapped_lat), 4326);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_animals_az_geo ON public.animals;
CREATE TRIGGER trg_animals_az_geo
  BEFORE INSERT OR UPDATE OF approx_lat, approx_lng ON public.animals
  FOR EACH ROW EXECUTE FUNCTION public.enforce_azerbaijan_and_approximate_location();

DROP TRIGGER IF EXISTS trg_lost_found_az_geo ON public.lost_found;
CREATE TRIGGER trg_lost_found_az_geo
  BEFORE INSERT OR UPDATE OF approx_lat, approx_lng ON public.lost_found
  FOR EACH ROW EXECUTE FUNCTION public.enforce_azerbaijan_and_approximate_location();
