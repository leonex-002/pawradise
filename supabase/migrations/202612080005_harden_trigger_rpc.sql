-- Pawradise — Migrasiya 005: Trigger funksiyasının birbaşa RPC çağırışından bağlanması
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
