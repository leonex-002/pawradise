import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Məxfilik siyasəti",
  description: "Pawradise platformasında şəxsi məlumatların qorunması, GPS/EXIF təmizlənməsi və gizlilik prinsipləri.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <Badge status="demo">Nümunə hüquqi mətn — hüquqşünas yoxlaması tələb olunur</Badge>
      <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
        Məxfilik Siyasəti
      </h1>
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9 shadow-[var(--shadow-soft)] space-y-5 text-sm leading-relaxed text-[var(--text)]">
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            1. Minimum məlumat toplanması
          </h2>
          <p className="text-[var(--text-muted)]">
            Platforma yalnız sahibləndirmə prosesi və elan yerləşdirmək üçün zəruri olan
            məlumatları toplayır. Telefon və e-poçt ünvanları elan sahibinin razılığı
            olmadan ictimai göstərilmir.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            2. Yerləşmə məxfiliyi və EXIF/GPS silinməsi
          </h2>
          <p className="text-[var(--text-muted)]">
            Yüklənən bütün şəkillərdən server tərəfində EXIF və GPS koordinatları
            avtomatik silinir. Xəritədə dəqiq ünvan əvəzinə ~1–2 km təxmini yerləşmə
            göstərilir.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            3. İstifadəçi hüquqları
          </h2>
          <p className="text-[var(--text-muted)]">
            Qeydiyyatlı istifadəçilər istənilən vaxt öz məlumatlarını yükləyə (ixrac edə)
            və hesablarının silinməsini tələb edə bilərlər.
          </p>
        </section>
      </div>
    </article>
  );
}
