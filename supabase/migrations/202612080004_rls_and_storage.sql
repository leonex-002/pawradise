-- Pawradise — Migrasiya 004: Bütün Cədvəllərdə RLS (Row Level Security) + Storage Qaydaları
-- Supabase Best Practices:
-- 1) SECURITY DEFINER rol yoxlayıcısı private (exposed olmayan) sxemdədir
-- 2) Bütün RLS siyasətlərində (select auth.uid()) istifadə olunur (sürətli initPlan)
-- 3) UPDATE siyasətlərində həm USING, həm WITH CHECK var (IDOR/owner dəyişdirmə bloklanır)
-- 4) Deprecated auth.role() əvəzinə TO authenticated istifadə olunur

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.has_any_role(required_roles public.user_role[])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY(required_roles)
  );
$$;

REVOKE ALL ON FUNCTION private.has_any_role(public.user_role[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_any_role(public.user_role[]) TO authenticated;

-- Yeni istifadəçi qeydiyyatdan keçəndə profil və standart 'user' rolu yaradılır
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Bütün cədvəllərdə RLS-i aktivləşdir
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.species ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animal_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animal_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shelters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_found ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adoption_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.success_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.azerbaijan_boundaries ENABLE ROW LEVEL SECURITY;

-- İstinad cədvəlləri (ictimai oxu, yalnız admin yazır)
CREATE POLICY "regions_public_read" ON public.regions FOR SELECT USING (TRUE);
CREATE POLICY "regions_staff_write" ON public.regions FOR ALL TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin']::public.user_role[]));

CREATE POLICY "districts_public_read" ON public.districts FOR SELECT USING (TRUE);
CREATE POLICY "districts_staff_write" ON public.districts FOR ALL TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin']::public.user_role[]));

CREATE POLICY "species_public_read" ON public.species FOR SELECT USING (TRUE);
CREATE POLICY "species_staff_write" ON public.species FOR ALL TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin']::public.user_role[]));

CREATE POLICY "breeds_public_read" ON public.breeds FOR SELECT USING (TRUE);
CREATE POLICY "breeds_staff_write" ON public.breeds FOR ALL TO authenticated
  USING (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));

CREATE POLICY "az_boundaries_public_read" ON public.azerbaijan_boundaries FOR SELECT USING (TRUE);

-- Profillər
CREATE POLICY "profiles_self_or_staff_read" ON public.profiles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));
CREATE POLICY "profiles_self_update" ON public.profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- İstifadəçi rolları
CREATE POLICY "roles_self_or_admin_read" ON public.user_roles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR private.has_any_role(ARRAY['admin']::public.user_role[]));
CREATE POLICY "roles_admin_manage" ON public.user_roles FOR ALL TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin']::public.user_role[]));

-- Heyvan elanları
CREATE POLICY "animals_public_read" ON public.animals FOR SELECT USING (
  (status IN ('available', 'urgent', 'foster', 'reserved', 'adopted') AND deleted_at IS NULL)
  OR owner_id = (SELECT auth.uid())
  OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
);
CREATE POLICY "animals_owner_insert" ON public.animals FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = owner_id AND status = 'pending');
CREATE POLICY "animals_owner_or_staff_update" ON public.animals FOR UPDATE TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  )
  WITH CHECK (
    (SELECT auth.uid()) = owner_id OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  );
CREATE POLICY "animals_owner_or_admin_delete" ON public.animals FOR DELETE TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id OR private.has_any_role(ARRAY['admin']::public.user_role[])
  );

-- Heyvan şəkilləri və sağlamlığı
CREATE POLICY "animal_photos_public_read" ON public.animal_photos FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.animals a WHERE a.id = animal_id AND (
    (a.status IN ('available', 'urgent', 'foster', 'reserved', 'adopted') AND a.deleted_at IS NULL)
    OR a.owner_id = (SELECT auth.uid())
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  ))
);
CREATE POLICY "animal_photos_owner_write" ON public.animal_photos FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.animals a WHERE a.id = animal_id AND (
      a.owner_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
    ))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.animals a WHERE a.id = animal_id AND (
      a.owner_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
    ))
  );

CREATE POLICY "animal_health_public_read" ON public.animal_health FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.animals a WHERE a.id = animal_id AND (
    (a.status IN ('available', 'urgent', 'foster', 'reserved', 'adopted') AND a.deleted_at IS NULL)
    OR a.owner_id = (SELECT auth.uid())
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  ))
);
CREATE POLICY "animal_health_owner_write" ON public.animal_health FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.animals a WHERE a.id = animal_id AND (
      a.owner_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
    ))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.animals a WHERE a.id = animal_id AND (
      a.owner_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
    ))
  );

-- Sığınacaqlar
CREATE POLICY "shelters_public_read" ON public.shelters FOR SELECT USING (
  (verified = TRUE AND deleted_at IS NULL)
  OR manager_id = (SELECT auth.uid())
  OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
);
CREATE POLICY "shelters_staff_write" ON public.shelters FOR ALL TO authenticated
  USING (manager_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]))
  WITH CHECK (manager_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));

-- İtmiş və tapılmış
CREATE POLICY "lost_found_public_read" ON public.lost_found FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "lost_found_auth_insert" ON public.lost_found FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = owner_id);
CREATE POLICY "lost_found_owner_update" ON public.lost_found FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = owner_id OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]))
  WITH CHECK ((SELECT auth.uid()) = owner_id OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));

-- Sahibləndirmə müraciətləri
CREATE POLICY "applications_parties_read" ON public.adoption_applications FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = applicant_id
    OR (SELECT auth.uid()) = animal_owner_id
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  );
CREATE POLICY "applications_applicant_insert" ON public.adoption_applications FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = applicant_id);
CREATE POLICY "applications_parties_update" ON public.adoption_applications FOR UPDATE TO authenticated
  USING (
    (SELECT auth.uid()) = applicant_id
    OR (SELECT auth.uid()) = animal_owner_id
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  )
  WITH CHECK (
    (SELECT auth.uid()) = applicant_id
    OR (SELECT auth.uid()) = animal_owner_id
    OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
  );

-- Söhbətlər və mesajlar
CREATE POLICY "conversations_participants_all" ON public.conversations FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = participant_a OR (SELECT auth.uid()) = participant_b)
  WITH CHECK ((SELECT auth.uid()) = participant_a OR (SELECT auth.uid()) = participant_b);

CREATE POLICY "messages_participants_read" ON public.messages FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_a = (SELECT auth.uid()) OR c.participant_b = (SELECT auth.uid()))
    )
  );
CREATE POLICY "messages_participants_insert" ON public.messages FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = sender_id AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND c.blocked_by IS NULL
        AND (c.participant_a = (SELECT auth.uid()) OR c.participant_b = (SELECT auth.uid()))
    )
  );

-- Bildirişlər və Sevimlilər
CREATE POLICY "notifications_self_all" ON public.notifications FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "favorites_self_all" ON public.favorites FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- Şikayətlər
CREATE POLICY "reports_insert_auth" ON public.reports FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = reporter_id);
CREATE POLICY "reports_self_or_staff_read" ON public.reports FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = reporter_id OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));
CREATE POLICY "reports_staff_update" ON public.reports FOR UPDATE TO authenticated
  USING (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));

-- Uğur hekayələri və İanə kampaniyaları
CREATE POLICY "stories_public_read" ON public.success_stories FOR SELECT USING (
  (approved = TRUE AND deleted_at IS NULL)
  OR author_id = (SELECT auth.uid())
  OR private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[])
);
CREATE POLICY "stories_auth_insert" ON public.success_stories FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = author_id AND approved = FALSE);
CREATE POLICY "stories_staff_update" ON public.success_stories FOR UPDATE TO authenticated
  USING (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));

CREATE POLICY "donations_public_read" ON public.donation_campaigns FOR SELECT USING (active = TRUE);
CREATE POLICY "donations_admin_write" ON public.donation_campaigns FOR ALL TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin']::public.user_role[]));

-- Təcili xilasetmə (ziyarətçi INSERT edə bilər, yalnız özü və səlahiyyətlilər oxuyur)
CREATE POLICY "emergency_insert_any" ON public.emergency_requests FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(contact_phone) >= 6 AND char_length(details) >= 5);
CREATE POLICY "emergency_self_or_staff_read" ON public.emergency_requests FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = reporter_id OR private.has_any_role(ARRAY['admin', 'moderator', 'shelter']::public.user_role[]));
CREATE POLICY "emergency_staff_update" ON public.emergency_requests FOR UPDATE TO authenticated
  USING (private.has_any_role(ARRAY['admin', 'moderator', 'shelter']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin', 'moderator', 'shelter']::public.user_role[]));

-- Audit jurnalı
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs FOR SELECT TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]));
CREATE POLICY "audit_logs_staff_insert" ON public.audit_logs FOR INSERT TO authenticated
  WITH CHECK (private.has_any_role(ARRAY['admin', 'moderator']::public.user_role[]));

-- Storage bucket-ları (animal-photos: ictimai oxu, yalnız sahibin yükləməsi/yeniləməsi/silməsi; SVG qadağan)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('animal-photos', 'animal-photos', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('private-docs', 'private-docs', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "animal_photos_bucket_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'animal-photos');
CREATE POLICY "animal_photos_bucket_auth_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'animal-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "animal_photos_bucket_owner_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'animal-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'animal-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "animal_photos_bucket_owner_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'animal-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
