-- Pawradise — Migrasiya 008: Admin üçün profiles cədvəlində istifadəçi bloklama (UPDATE) RLS siyasəti

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (private.has_any_role(ARRAY['admin']::public.user_role[]))
  WITH CHECK (private.has_any_role(ARRAY['admin']::public.user_role[]));
