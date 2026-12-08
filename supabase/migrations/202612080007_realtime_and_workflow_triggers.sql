-- Pawradise — Migrasiya 007: Supabase Realtime + Mesaj Oxundu Siyasəti + Avtomatik Bildiriş Trigger-ləri

-- 1) Realtime publication-a messages və notifications cədvəllərini əlavə et
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END $$;

-- 2) Mesajların qarşı tərəf tərəfindən oxunmuş (read_at) kimi işarələnməsi siyasəti
DROP POLICY IF EXISTS "messages_recipient_mark_read" ON public.messages;
CREATE POLICY "messages_recipient_mark_read" ON public.messages
  FOR UPDATE TO authenticated
  USING (
    sender_id <> (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_a = (SELECT auth.uid()) OR c.participant_b = (SELECT auth.uid()))
    )
  )
  WITH CHECK (
    sender_id <> (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_a = (SELECT auth.uid()) OR c.participant_b = (SELECT auth.uid()))
    )
  );

-- 3) Sahibləndirmə müraciəti bildiriş trigger-i (SECURITY DEFINER — service role açarına ehtiyac yoxdur)
CREATE OR REPLACE FUNCTION public.notify_on_application_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_animal_name TEXT;
  v_status_az TEXT;
BEGIN
  SELECT name INTO v_animal_name FROM public.animals WHERE id = NEW.animal_id;
  v_animal_name := COALESCE(v_animal_name, 'Heyvan elanı');

  IF TG_OP = 'INSERT' THEN
    IF NEW.animal_owner_id IS NOT NULL AND NEW.animal_owner_id <> NEW.applicant_id THEN
      INSERT INTO public.notifications (user_id, kind, title, body, href)
      VALUES (
        NEW.animal_owner_id,
        'application_new',
        'Yeni sahiblənmə müraciəti: ' || v_animal_name,
        NEW.full_name || ' adlı istifadəçi sahiblənmə müraciəti göndərdi.',
        '/dashboard'
      );
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    v_status_az := CASE NEW.status
      WHEN 'under_review' THEN 'baxılır'
      WHEN 'accepted' THEN 'qəbul edildi! Söhbət otağı açıldı'
      WHEN 'rejected' THEN 'təəssüf ki, qəbul edilmədi'
      WHEN 'withdrawn' THEN 'geri çəkildi'
      ELSE NEW.status::text
    END;

    IF NEW.status <> 'withdrawn' THEN
      INSERT INTO public.notifications (user_id, kind, title, body, href)
      VALUES (
        NEW.applicant_id,
        'application_status',
        v_animal_name || ' müraciəti ' || v_status_az,
        COALESCE(NEW.meeting_plan, NEW.rejection_reason, 'Ətraflı məlumat üçün şəxsi kabinetinizə baxın.'),
        '/dashboard'
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_on_application_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notify_application_change ON public.adoption_applications;
CREATE TRIGGER trg_notify_application_change
  AFTER INSERT OR UPDATE OF status ON public.adoption_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_application_change();

-- 4) Yeni mesaj bildiriş trigger-i
CREATE OR REPLACE FUNCTION public.notify_on_new_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recipient UUID;
BEGIN
  SELECT CASE
    WHEN c.participant_a = NEW.sender_id THEN c.participant_b
    ELSE c.participant_a
  END
  INTO v_recipient
  FROM public.conversations c
  WHERE c.id = NEW.conversation_id;

  IF v_recipient IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, kind, title, body, href)
    VALUES (
      v_recipient,
      'message_new',
      'Yeni mesajınız var',
      LEFT(NEW.body, 140),
      '/dashboard'
    );
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_on_new_message() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notify_new_message ON public.messages;
CREATE TRIGGER trg_notify_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_new_message();
