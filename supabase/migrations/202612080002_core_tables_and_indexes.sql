-- Pawradise — Migrasiya 002: Əsas Cədvəllər, İndekslər və updated_at Trigger-ləri

-- Ortaq updated_at yeniləmə funksiyası
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. İstifadəçi profilləri (auth.users ilə əlaqəli)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  avatar_url TEXT,
  region_id TEXT,
  show_phone_to_logged_in BOOLEAN NOT NULL DEFAULT FALSE,
  show_email_to_logged_in BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 2. İstifadəçi rolları (istifadəçinin özünün dəyişə bilməyəcəyi ayrıca cədvəl)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'user',
  granted_by UUID REFERENCES auth.users(id),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- 3. 14 İqtisadi Rayon (Azərbaycan)
CREATE TABLE IF NOT EXISTS public.regions (
  id TEXT PRIMARY KEY,
  name_az TEXT NOT NULL UNIQUE,
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Şəhər və İnzibati Rayonlar (hər rayon yalnız 1 iqtisadi rayona bağlıdır)
CREATE TABLE IF NOT EXISTS public.districts (
  id TEXT PRIMARY KEY,
  region_id TEXT NOT NULL REFERENCES public.regions(id) ON DELETE RESTRICT,
  name_az TEXT NOT NULL,
  approx_lat DOUBLE PRECISION NOT NULL,
  approx_lng DOUBLE PRECISION NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_districts_region_id ON public.districts(region_id);

-- 5. Növlər və Cinslər
CREATE TABLE IF NOT EXISTS public.species (
  id public.animal_species PRIMARY KEY,
  name_az TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.breeds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  species_id public.animal_species NOT NULL REFERENCES public.species(id) ON DELETE CASCADE,
  name_az TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (species_id, name_az)
);

-- 6. Heyvan Elanları (ictimai koordinat yalnız ~1.5 km təxminiləşdirilmiş nöqtədir)
CREATE TABLE IF NOT EXISTS public.animals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  owner_display_name TEXT NOT NULL DEFAULT 'Pawradise İstifadəçisi',
  owner_role TEXT NOT NULL DEFAULT 'individual',
  name TEXT NOT NULL,
  species public.animal_species NOT NULL,
  breed TEXT NOT NULL,
  age_months INTEGER NOT NULL CHECK (age_months >= 0 AND age_months <= 360),
  age_label TEXT NOT NULL,
  gender public.animal_gender NOT NULL,
  size public.animal_size NOT NULL,
  region_id TEXT NOT NULL REFERENCES public.regions(id),
  district_id TEXT NOT NULL REFERENCES public.districts(id),
  approx_lat DOUBLE PRECISION NOT NULL,
  approx_lng DOUBLE PRECISION NOT NULL,
  approx_geom GEOMETRY(Point, 4326),
  status public.animal_status NOT NULL DEFAULT 'pending',
  description TEXT NOT NULL,
  rescue_story TEXT NOT NULL DEFAULT '',
  traits TEXT[] NOT NULL DEFAULT '{}',
  apartment_friendly BOOLEAN NOT NULL DEFAULT TRUE,
  beginner_friendly BOOLEAN NOT NULL DEFAULT TRUE,
  energy_level TEXT NOT NULL DEFAULT 'medium',
  monthly_budget_level TEXT NOT NULL DEFAULT 'medium',
  hypoallergenic_friendly BOOLEAN NOT NULL DEFAULT FALSE,
  search_vector TSVECTOR,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_animals_status_region_district
  ON public.animals(status, region_id, district_id)
  WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_animals_geom ON public.animals USING GIST(approx_geom);
CREATE INDEX IF NOT EXISTS idx_animals_search ON public.animals USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_animals_name_trgm ON public.animals USING GIN(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_animals_owner_id ON public.animals(owner_id);

-- 7. Heyvan Şəkilləri
CREATE TABLE IF NOT EXISTS public.animal_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_animal_photos_animal_id ON public.animal_photos(animal_id);

-- 8. Heyvan Sağlamlıq Məlumatları
CREATE TABLE IF NOT EXISTS public.animal_health (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL UNIQUE REFERENCES public.animals(id) ON DELETE CASCADE,
  vaccinated BOOLEAN NOT NULL DEFAULT FALSE,
  sterilized BOOLEAN NOT NULL DEFAULT FALSE,
  microchipped BOOLEAN NOT NULL DEFAULT FALSE,
  parasite_treated BOOLEAN NOT NULL DEFAULT FALSE,
  vaccines JSONB NOT NULL DEFAULT '[]'::jsonb,
  health_summary TEXT NOT NULL DEFAULT '',
  special_needs TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Sığınacaqlar (ictimai ünvan icazəlidir)
CREATE TABLE IF NOT EXISTS public.shelters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manager_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  region_id TEXT NOT NULL REFERENCES public.regions(id),
  district_name TEXT NOT NULL,
  public_address TEXT NOT NULL,
  approx_lat DOUBLE PRECISION NOT NULL,
  approx_lng DOUBLE PRECISION NOT NULL,
  geom GEOMETRY(Point, 4326),
  phone TEXT NOT NULL,
  working_hours TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 20,
  current_animals INTEGER NOT NULL DEFAULT 0,
  accepted_species public.animal_species[] NOT NULL DEFAULT '{dog,cat}',
  needs TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_shelters_region_id ON public.shelters(region_id);
CREATE INDEX IF NOT EXISTS idx_shelters_geom ON public.shelters USING GIST(geom);

-- 10. İtmiş və Tapılmış Heyvanlar
CREATE TABLE IF NOT EXISTS public.lost_found (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  listing_type public.lost_found_type NOT NULL,
  species public.animal_species NOT NULL,
  pet_name TEXT NOT NULL,
  breed TEXT NOT NULL DEFAULT '',
  color_markings TEXT NOT NULL,
  region_id TEXT NOT NULL REFERENCES public.regions(id),
  district_name TEXT NOT NULL,
  approx_area TEXT NOT NULL,
  approx_lat DOUBLE PRECISION NOT NULL,
  approx_lng DOUBLE PRECISION NOT NULL,
  approx_geom GEOMETRY(Point, 4326),
  last_seen_date DATE NOT NULL,
  reward_text TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reunited')),
  photo_url TEXT NOT NULL,
  contact_label TEXT NOT NULL DEFAULT '',
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_lost_found_region_species ON public.lost_found(region_id, species, status);

-- 11. Sahibləndirmə Müraciətləri (yalnız müraciətçi, elan sahibi və səlahiyyətli moderasiya)
CREATE TABLE IF NOT EXISTS public.adoption_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  animal_owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  housing_type TEXT NOT NULL,
  ownership_type TEXT NOT NULL,
  landlord_permission BOOLEAN,
  household_count INTEGER NOT NULL DEFAULT 1,
  kids_or_other_pets TEXT NOT NULL DEFAULT '',
  daily_alone_hours INTEGER NOT NULL DEFAULT 0,
  vet_budget_ready BOOLEAN NOT NULL DEFAULT TRUE,
  experience TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE CHECK (consent_given = TRUE),
  status public.application_status NOT NULL DEFAULT 'submitted',
  rejection_reason TEXT,
  meeting_plan TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Eyni istifadəçi eyni heyvana yalnız 1 aktiv müraciət verə bilər
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_application
  ON public.adoption_applications(animal_id, applicant_id)
  WHERE status IN ('submitted', 'under_review', 'accepted');

-- 12. Real-time Söhbətlər və Mesajlar
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
  participant_a UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  participant_b UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  blocked_by UUID REFERENCES auth.users(id),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (participant_a <> participant_b)
);
CREATE INDEX IF NOT EXISTS idx_conversations_participants ON public.conversations(participant_a, participant_b);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  read_at TIMESTAMPTZ,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at);

-- 13. Bildirişlər
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  href TEXT,
  read_at TIMESTAMPTZ,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, read_at);

-- 14. Sevimlilər
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, animal_id)
);

-- 15. Şikayətlər (eyni istifadəçi eyni elana təkrar şikayət edə bilməz)
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('animal', 'user', 'message', 'shelter')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  status public.report_status NOT NULL DEFAULT 'open',
  moderator_note TEXT,
  resolved_by UUID REFERENCES auth.users(id),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reporter_id, target_type, target_id)
);

-- 16. Uğur Hekayələri
CREATE TABLE IF NOT EXISTS public.success_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  animal_name TEXT NOT NULL,
  family_label TEXT NOT NULL,
  region_name TEXT NOT NULL,
  adopted_date DATE NOT NULL,
  quote TEXT NOT NULL,
  before_note TEXT NOT NULL,
  after_note TEXT NOT NULL,
  before_photo_url TEXT NOT NULL,
  after_photo_url TEXT NOT NULL,
  approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 17. İanə Kampaniyaları (Demo rejim)
CREATE TABLE IF NOT EXISTS public.donation_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shelter_id UUID REFERENCES public.shelters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  shelter_name TEXT NOT NULL,
  region_name TEXT NOT NULL,
  description TEXT NOT NULL,
  goal_azn INTEGER NOT NULL CHECK (goal_azn > 0),
  raised_azn INTEGER NOT NULL DEFAULT 0 CHECK (raised_azn >= 0),
  supporters_count INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. Təcili Xilasetmə Müraciətləri
CREATE TABLE IF NOT EXISTS public.emergency_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  region_id TEXT NOT NULL REFERENCES public.regions(id),
  district_id TEXT NOT NULL REFERENCES public.districts(id),
  contact_phone TEXT NOT NULL,
  condition TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'escalated')),
  escalated_at TIMESTAMPTZ,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. Silinməz Audit Jurnalı (yalnız əlavə olunur — UPDATE/DELETE bloklanır)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs cədvəli silinə və ya dəyişdirilə bilməz.';
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- Tam mətn axtarış vektoru yenilənməsi (animals)
CREATE OR REPLACE FUNCTION public.update_animal_search_vector()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, extensions
AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('simple', unaccent(COALESCE(NEW.name, ''))), 'A') ||
    setweight(to_tsvector('simple', unaccent(COALESCE(NEW.breed, ''))), 'B') ||
    setweight(to_tsvector('simple', unaccent(COALESCE(NEW.description, ''))), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_animals_search_vector ON public.animals;
CREATE TRIGGER trg_animals_search_vector
  BEFORE INSERT OR UPDATE OF name, breed, description ON public.animals
  FOR EACH ROW EXECUTE FUNCTION public.update_animal_search_vector();
