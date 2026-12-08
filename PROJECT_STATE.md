# PROJECT_STATE
stage: done
current_phase: 10
gate_a_frontend_approved: true
gate_b_admin_approved: true
environment:
  ask_tool: yes
  shell: yes (node v23.11.1, npm.cmd 10.9.2, Windows PowerShell)
  browser_agent: yes
  connectors: supabase_mcp (pawradise / ywmdnsdappzysmojsqef, eu-central-1) + vercel-plugin_vercel (pawradise / prj_RgVlXbFsoiNoqopXSe4ciuwLCHJg, team: leonardo-1705)
  localhost_reachable: yes (requires BypassSandbox for user browser access on Windows)

## Sayt
name: Pawradise
tagline_az: Hər pəncəyə bir yuva, hər həyata bir ümid.
tagline_en: Every paw deserves a paradise.
type: Sahibsiz heyvanların paylaşılması, xilas edilməsi və sahibləndirilməsi platforması (Azərbaycan)
goal_audience: Heyvansevərlər, könüllülər, sığınacaqlar, baytarlıq klinikaları (Azərbaycan Respublikası)
main_action: Heyvan sahiblən, Elan paylaş, Xəritədə kəşf et

## Qərarlar
tech:
  framework: Next.js (App Router) + React + TypeScript (strict)
  styling: Tailwind CSS + CSS design tokens + Lucide Icons
  animations: Native CSS scroll()/view() + Framer Motion fallback
  map: Leaflet.js + react-leaflet + OpenStreetMap + GeoJSON (14 iqtisadi rayon) + Marker Clustering
  backend: Supabase (PostgreSQL + PostGIS + Auth + Storage + Realtime)
  deploy: Vercel
pages:
  - / (Ana səhifə — 10 sahnəli scroll-driven hekayə)
  - /animals (Heyvanlar siyahısı + filtrlər)
  - /animals/[slug] (Heyvan profili)
  - /map (Azərbaycan İnteraktiv Xəritəsi)
  - /post-listing (Elan yerləşdir — 6 addımlı stepper)
  - /shelters (Sığınacaqlar)
  - /lost-found (İtmiş və tapılmış heyvanlar)
  - /emergency (Təcili xilasetmə)
  - /stories (Uğur hekayələri)
  - /match (AI Pet Matching — demo qayda əsaslı)
  - /donate (İanə — demo rejimi)
  - /about, /rules, /privacy, /terms (Haqqımızda və hüquqi səhifələr)
  - /auth/* & /dashboard (Ziyarətçi hesabı — admin panelindən tam ayrı)
  - /admin (Ayrıca admin paneli — yalnız Mərhələ 8-də, public saytda heç bir izi yoxdur)
header_items:
  - Ana səhifə
  - Heyvanlar
  - Xəritə
  - Elan yerləşdir
  - Sığınacaqlar
  - İtmiş heyvanlar
  - Uğur hekayələri
  - Haqqımızda
  - Daxil ol
  - Qeydiyyat
visitor_registration: yes (ayrıca ziyarətçi hesabı, admin girişindən tam ayrı)
admin_login_method: email_password (Supabase Auth, yalnız tək 'admin' rolu)
design:
  palette_light: "#FFF8EE bg, #FFFFFF surface, #245C46 primary, #DDEFE4 primary-soft, #F4A261 accent, #222222 text"
  palette_dark: "#121A16 bg, #1B2620 surface, #6FCF97 primary, #1F3329 primary-soft, #F4A261 accent, #F3EFE6 text"
  style: Modern, minimalist, emosional, premium, yumru kartlar (24px), istifadəçinin təqdim etdiyi Pawradise loqosu (ev+ürək+it+pişik+əl)
  logo_source: C:/Users/user/.gemini/antigravity/brain/341cb9dd-4c03-4aac-a59e-148d4579f3dc/.user_uploaded/media_1796749793023_9a65224e.jpg
  responsive: Mobile-first (375px, 768px, 1280px, 1920px)
  languages: [az (only — təmiz URL-lər, dil seçici yoxdur)]
  images: Orijinal SVG illüstrasiyalar + açıq lisenziyalı heyvan fotoları (ATTRIBUTIONS.md)
  texts: AI tərəfindən hazırlanan Azərbaycan dili mətnləri (messages/az.json)
  ctas: [Heyvan sahiblən, Elan paylaş, Xəritədə kəşf et]

## Tərəqqi
frontend:
  path: c:\Users\user\Desktop\Pawradise Web App
  dev_url: http://localhost:3000
  last_check: Phase 4 PASS (Leaflet + OSM + 14 regions/74 districts GeoJSON, MarkerClusterGroup v2, 42 active markers, 0 console/hydration errors, 0 admin hits — ready for Gate A)
supabase:
  project_ref: ywmdnsdappzysmojsqef
  region: eu-central-1
  migrations_applied: 6 (001_extensions_and_enums .. 006_split_anon_public_read_policies)
  tables: [profiles, user_roles, regions, districts, species, breeds, animals, animal_photos, animal_health, shelters, lost_found, adoption_applications, conversations, messages, notifications, favorites, reports, success_stories, donation_campaigns, emergency_requests, audit_logs, azerbaijan_boundaries]
  rls: live_verified_all_22_tables
  live_health_check: PASS (/api/health -> databaseMode: supabase, connected: true, regions: 14, publishedAnimals: 35)
vercel:
  project: pawradise (prj_RgVlXbFsoiNoqopXSe4ciuwLCHJg)
  team: leonardo-1705
  prod_url: https://pawradise-lovat.vercel.app
  deployment_id: dpl_ECMiartBueg3NfuAVCMbtqw3Ysev
  live_qa: PASS (200 OK across /, /api/health, /animals, /map, /robots.txt, /sitemap.xml; /admin -> /admin/login with X-Robots-Tag: noindex; 0 admin leaks; 0 console/CSP errors)

## Açıq suallar / növbəti addım
- Bütün 10 mərhələ tam tamamlandı və canlı yayına verildi!
- İstifadəçi üçün yalnız 2 hesab tənzimləməsi: Supabase Auth Redirect URL-lərinə `https://pawradise-lovat.vercel.app/**` əlavə etmək və qeydiyyatdan sonra istədiyi e-poçta `admin` rolu vermək.
