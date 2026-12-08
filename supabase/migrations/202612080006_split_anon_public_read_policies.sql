-- Pawradise — Migrasiya 006: Anonim (anon) və giriş etmiş (authenticated) SELECT siyasətlərinin ayrılması
-- Səbəb: private.has_any_role() yalnız authenticated roluna icazəlidir.
-- Anonim ziyarətçilər üçün ayrıca TO anon SELECT siyasəti həm daha təhlükəsizdir, həm də sürətlidir.

-- 1) public.animals
DROP POLICY IF EXISTS "animals_public_read" ON public.animals;

CREATE POLICY "animals_anon_public_read" ON public.animals
  FOR SELECT TO anon
  USING (
    status IN ('available', 'urgent', 'foster', 'reserved', 'adopted')
    AND deleted_at IS NULL
  );

CREATE POLICY "animals_auth_read" ON public.animals
  FOR SELECT TO authenticated
  USING (
    (status IN ('available', 'urgent', 'foster', 'reserved', 'adopted') AND deleted_at IS NULL)
    OR owner_id = (SELECT auth.uid())
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  );

-- 2) public.animal_photos
DROP POLICY IF EXISTS "animal_photos_public_read" ON public.animal_photos;

CREATE POLICY "animal_photos_anon_public_read" ON public.animal_photos
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.animals a
      WHERE a.id = animal_id
        AND a.status IN ('available', 'urgent', 'foster', 'reserved', 'adopted')
        AND a.deleted_at IS NULL
    )
  );

CREATE POLICY "animal_photos_auth_read" ON public.animal_photos
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.animals a
      WHERE a.id = animal_id AND (
        (a.status IN ('available', 'urgent', 'foster', 'reserved', 'adopted') AND a.deleted_at IS NULL)
        OR a.owner_id = (SELECT auth.uid())
        OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
      )
    )
  );

-- 3) public.animal_health
DROP POLICY IF EXISTS "animal_health_public_read" ON public.animal_health;

CREATE POLICY "animal_health_anon_public_read" ON public.animal_health
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.animals a
      WHERE a.id = animal_id
        AND a.status IN ('available', 'urgent', 'foster', 'reserved', 'adopted')
        AND a.deleted_at IS NULL
    )
  );

CREATE POLICY "animal_health_auth_read" ON public.animal_health
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.animals a
      WHERE a.id = animal_id AND (
        (a.status IN ('available', 'urgent', 'foster', 'reserved', 'adopted') AND a.deleted_at IS NULL)
        OR a.owner_id = (SELECT auth.uid())
        OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
      )
    )
  );

-- 4) public.shelters
DROP POLICY IF EXISTS "shelters_public_read" ON public.shelters;

CREATE POLICY "shelters_anon_public_read" ON public.shelters
  FOR SELECT TO anon
  USING (verified = TRUE AND deleted_at IS NULL);

CREATE POLICY "shelters_auth_read" ON public.shelters
  FOR SELECT TO authenticated
  USING (
    (verified = TRUE AND deleted_at IS NULL)
    OR manager_id = (SELECT auth.uid())
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  );

-- 5) public.success_stories
DROP POLICY IF EXISTS "stories_public_read" ON public.success_stories;

CREATE POLICY "stories_anon_public_read" ON public.success_stories
  FOR SELECT TO anon
  USING (approved = TRUE AND deleted_at IS NULL);

CREATE POLICY "stories_auth_read" ON public.success_stories
  FOR SELECT TO authenticated
  USING (
    (approved = TRUE AND deleted_at IS NULL)
    OR author_id = (SELECT auth.uid())
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  );
