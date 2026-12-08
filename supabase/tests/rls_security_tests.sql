-- Pawradise — RLS və Coğrafi Təhlükəsizlik Testləri
-- Bu fayl Supabase SQL Editor və ya `psql` ilə icra edilərək bütün kilidləri yoxlayır.

DO $$
DECLARE
  unprotected_count INTEGER;
  az_baku BOOLEAN;
  az_nakhchivan BOOLEAN;
  az_shusha BOOLEAN;
  foreign_istanbul BOOLEAN;
  foreign_london BOOLEAN;
BEGIN
  -- 1. public sxemindəki BÜTÜN cədvəllərdə RLS aktiv olmalıdır
  SELECT COUNT(*) INTO unprotected_count
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename NOT IN ('spatial_ref_sys')
    AND rowsecurity = FALSE;

  IF unprotected_count > 0 THEN
    RAISE EXCEPTION 'FAIL: % ədəd cədvəldə RLS aktiv deyil!', unprotected_count;
  END IF;
  RAISE NOTICE 'PASS [1/4]: Bütün public cədvəllərdə RLS aktivdir.';

  -- 2. Azərbaycan daxili koordinatlar qəbul edilməlidir (Bakı, Naxçıvan, Şuşa)
  az_baku := public.is_within_azerbaijan(40.4093, 49.8671);
  az_nakhchivan := public.is_within_azerbaijan(39.2089, 45.4122);
  az_shusha := public.is_within_azerbaijan(39.7600, 46.7490);
  IF NOT (az_baku AND az_nakhchivan AND az_shusha) THEN
    RAISE EXCEPTION 'FAIL: Azərbaycan daxili koordinat qəbul edilmədi!';
  END IF;
  RAISE NOTICE 'PASS [2/4]: Bakı, Naxçıvan və Şuşa koordinatları təsdiqləndi.';

  -- 3. Xarici koordinatlar rədd edilməlidir (İstanbul, London)
  foreign_istanbul := public.is_within_azerbaijan(41.0082, 28.9784);
  foreign_london := public.is_within_azerbaijan(51.5072, -0.1276);
  IF foreign_istanbul OR foreign_london THEN
    RAISE EXCEPTION 'FAIL: Xarici koordinat bloklanmadı!';
  END IF;
  RAISE NOTICE 'PASS [3/4]: Xarici koordinatlar (İstanbul, London) bloklandı.';

  -- 4. Xarici koordinatla animals cədvəlinə INSERT cəhdi trigger tərəfindən rədd edilməlidir
  BEGIN
    INSERT INTO public.animals (
      slug, name, species, breed, age_months, age_label, gender, size,
      region_id, district_id, approx_lat, approx_lng, status, description, is_demo
    ) VALUES (
      'test-foreign-block', 'Test', 'dog', 'Test', 12, '1 yaş', 'male', 'small',
      'baki', 'baki-nerimanov', 41.0082, 28.9784, 'pending', 'Test', TRUE
    );
    RAISE EXCEPTION 'FAIL: Xarici koordinatlı elan INSERT edildi!';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM LIKE '%Azərbaycan Respublikasının ərazisi%' THEN
      RAISE NOTICE 'PASS [4/4]: Xarici koordinatlı elan trigger tərəfindən rədd edildi.';
    ELSE
      RAISE;
    END IF;
  END;
END;
$$;
