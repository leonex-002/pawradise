import type { Metadata } from "next";
import Link from "next/link";
import { Heart, MapPin, ShieldCheck, Users } from "lucide-react";
import { PawradiseLogo } from "@/components/layout/PawradiseLogo";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Haqqımızda",
  description:
    "Pawradise — Azərbaycan üzrə sahibsiz heyvanların paylaşılması, xilas edilməsi və məsuliyyətli sahibləndirilməsi platforması.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <section className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12 shadow-[var(--shadow-soft)] space-y-5">
        <Badge status="available">Pawradise missiyası</Badge>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
              Hər pəncəyə bir yuva, hər həyata bir ümid.
            </h1>
            <p className="text-base leading-relaxed text-[var(--text-muted)]">
              Pawradise Azərbaycan Respublikasının bütün 14 iqtisadi rayonunda
              sahibsiz it, pişik və digər ev heyvanlarını məsuliyyətli ailələr,
              könüllülər, sığınacaqlar və baytarlıq klinikaları ilə təhlükəsiz şəkildə
              birləşdirmək üçün qurulmuş müasir icma platformasıdır.
            </p>
          </div>
          <PawradiseLogo size="lg" showWordmark={false} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            Icon: Heart,
            title: "Hörmətli və ümidverici ton",
            desc: "Sensasiya və şok təsvirlər deyil, heyvanların xarakterini, sağlamlığını və yeni həyat potensialını önə çıxarırıq.",
          },
          {
            Icon: ShieldCheck,
            title: "Məxfilik və təhlükəsizlik",
            desc: "Dəqiq ev ünvanları heç vaxt paylaşılmır; yalnız ~1–2 km təxmini ərazi göstərilir və şəkillərdən gizli GPS məlumatları silinir.",
          },
          {
            Icon: MapPin,
            title: "Bütün Azərbaycan əhatəsi",
            desc: "Bakıdan Naxçıvana, Qarabağdan Şəkiyə və Lənkərana qədər bütün 14 iqtisadi rayon və inzibati rayonlar dəstəklənir.",
          },
        ].map(({ Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] space-y-3"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="font-heading text-xl font-bold text-[var(--text)]">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">{desc}</p>
          </div>
        ))}
      </section>

      <section className="rounded-[24px] border border-[var(--border)] bg-[var(--primary-soft)]/55 p-7 space-y-3">
        <h2 className="font-heading text-2xl font-bold text-[var(--primary)] flex items-center gap-2">
          <Users className="h-6 w-6" aria-hidden="true" />
          <span>Heyvanların müdafiəsi və məsuliyyət</span>
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text)]">
          Azərbaycan Respublikasının qanunvericiliyinə uyğun olaraq heyvanlara qarşı
          qəddar rəftar, onların təhlükəyə atılması və ya istismarı qadağandır.
          Pawradise kommersiya satışı platforması deyil — əsas məqsəd ödənişsiz,
          məsuliyyətli sahibləndirmə və xilasetməyə dəstəkdir.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/animals"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-white dark:text-[#121A16]"
          >
            Heyvanlara bax
          </Link>
          <Link
            href="/rules"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary)]"
          >
            Platforma qaydaları
          </Link>
        </div>
      </section>
    </div>
  );
}
