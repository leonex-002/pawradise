import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Platforma qaydaları",
  description: "Pawradise icma qaydaları, məsuliyyətli sahibləndirmə prinsipləri və heyvan hüquqları.",
};

export default function RulesPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <Badge status="demo">Nümunə hüquqi mətn — hüquqşünas yoxlaması tələb olunur</Badge>
      <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
        Pawradise Platforma Qaydaları
      </h1>
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9 shadow-[var(--shadow-soft)] space-y-5 text-sm leading-relaxed text-[var(--text)]">
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            1. Ödənişsiz və məsuliyyətli sahibləndirmə
          </h2>
          <p className="text-[var(--text-muted)]">
            Pawradise yalnız sahibsiz və ya yuvaya ehtiyacı olan heyvanların
            sahibləndirilməsi, xilas edilməsi və itmiş heyvanların tapılması üçündür.
            Kommersiya məqsədli heyvan alqı-satqısı qəti qadağandır.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            2. Qəddar rəftara sıfır dözümlülük
          </h2>
          <p className="text-[var(--text-muted)]">
            Azərbaycan Respublikasında heyvanlara qarşı qəddar rəftar qanunla qadağandır.
            Zorakılıq, şok xarakterli təsvirlər və ya saxta elanlar dərhal bloklanır.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            3. Coğrafi əhatə və məxfilik
          </h2>
          <p className="text-[var(--text-muted)]">
            Elanlar yalnız Azərbaycan Respublikası ərazisi üzrə qəbul olunur. Şəxsi ev
            ünvanı deyil, yalnız təxmini ərazi qeyd olunmalıdır.
          </p>
        </section>
      </div>
    </article>
  );
}
