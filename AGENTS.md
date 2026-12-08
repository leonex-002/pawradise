# Pawradise — Layihə Qaydaları (AGENTS.md)

Bu sənəd **Pawradise** (Azərbaycan üzrə sahibsiz heyvanların paylaşılması, xilas edilməsi və sahibləndirilməsi platforması) üçün texniki standartları, arxitektura qaydalarını və təhlükəsizlik tələblərini müəyyən edir.

## 1. Brend və Dil
- **Brend:** Pawradise — *"Hər pəncəyə bir yuva, hər həyata bir ümid."*
- **Dil:** Yalnız Azərbaycan dili (`lang="az"`). Bütün UI mətnləri mərkəzi `messages/az.json` faylında saxlanılır; koda sərt yazılmış mətn olmamalıdır.
- **Loqo:** İstifadəçinin təqdim etdiyi orijinal Pawradise loqosu (`public/brand/pawradise-logo.png`).
- **Ton:** İsti, səmimi, hörmətli. Şok və sensasiya xarakterli təsvirlər qadağandır.

## 2. Texnologiya Yığını (Stack)
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, Lucide Icons, Framer Motion (scroll fallback).
- **Tema:** `next-themes` (Light/Dark rejim, WCAG AA ≥ 4.5:1 kontrast).
- **Xəritə:** Leaflet.js, `react-leaflet`, OpenStreetMap, GeoJSON (Azərbaycanın 14 iqtisadi rayonu + bütün inzibati rayonları, Naxçıvan daxil), Marker Clustering.
- **Backend (Mərhələ 5+):** Supabase (PostgreSQL + PostGIS + Auth + Storage + Realtime).
- **Deploy (Mərhələ 10):** Vercel.

## 3. Rəng Tokenləri (`src/app/globals.css`)
- **Light:** `--bg: #FFF8EE`, `--surface: #FFFFFF`, `--primary: #245C46`, `--primary-soft: #DDEFE4`, `--accent: #F4A261`, `--text: #222222`.
- **Dark:** `--bg: #121A16`, `--surface: #1B2620`, `--primary: #6FCF97`, `--primary-soft: #1F3329`, `--accent: #F4A261`, `--text: #F3EFE6`.
- **Radius:** Kartlar `24px`, düymələr `999px`, inputlar `14px`.
- **Kölgə:** `0 8px 30px rgba(36, 92, 70, 0.10)`.

## 4. Qovluq Strukturu
- `messages/az.json` — Bütün Azərbaycan dili mətnləri.
- `src/app/(public)/` — İctimai səhifələr (heç bir admin izi yoxdur).
- `src/components/ui/` — Təkrar istifadə edilən UI komponentləri.
- `src/components/layout/` — Header, Footer, ThemeToggle, PawradiseLogo.
- `src/components/scroll/` — 10 sahnəli scroll-driven hekayə komponentləri.
- `src/data/mock/` — Frontend mərhələsi üçün vahid demo məlumatlar (`is_demo: true`).
- `src/lib/data/` — Məlumat qatı (Mərhələ 5-də mock-dan Supabase-ə keçəcək).
- `public/brand/`, `public/geo/`, `public/illustrations/` — Brend, xəritə və orijinal SVG resursları.

## 5. Kod Keyfiyyəti
- `strict: true` — `any` istifadəsi qadağandır (ESLint error).
- Hər mərhələ sonunda `npm.cmd run lint`, `npm.cmd run typecheck` və `npm.cmd run build` xətasız keçməlidir.
- Bütün interaktiv elementlərdə görünən `:focus-visible` halqası, toxunma hədəfi ≥ 44px.
- Animasiyalar yalnız `transform`, `opacity`, `clip-path`, `stroke-dashoffset` xassələrini istifadə edir və `@media (prefers-reduced-motion: reduce)` zamanı söndürülür.

## 6. Təhlükəsizlik və "Heç Vaxt Etmə" Siyahısı
- **HEÇ VAXT** public səhifələrdə, header-də, footer-də, `sitemap.xml`-də və ya `robots.txt`-də admin linki, düyməsi və ya izi qoyma.
- **HEÇ VAXT** `SUPABASE_SERVICE_ROLE_KEY`, API açarı, parol və ya tokeni brauzer koduna, Git-ə, chat-ə və ya artifact-a yazma.
- **HEÇ VAXT** dəqiq şəxsi ünvanı və ya dəqiq GPS koordinatını ictimaiyyətə göstərmə (yalnız ~1–2 km təxmini yerləşmə).
- **HEÇ VAXT** RLS-siz Supabase cədvəli buraxma.
- **HEÇ VAXT** istifadəçi yükləmələrində SVG-yə icazə vermə və EXIF/GPS silinmədən şəkil saxlama.
- **HEÇ VAXT** demo məlumatlarda real şəxs adı, telefon və ya ünvan istifadə etmə.
- **HEÇ VAXT** RescueMe.org və ya başqa saytdan loqo, mətn, kod və ya dizayn kopyalama.
- **HEÇ VAXT** istifadəçi təsdiqi olmadan mərhələ qapısını keçmə.
