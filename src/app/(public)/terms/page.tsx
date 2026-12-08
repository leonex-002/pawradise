import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "İstifadə şərtləri",
  description: "Pawradise platformasından istifadə şərtləri və tərəflərin məsuliyyəti.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <Badge status="demo">Nümunə hüquqi mətn — hüquqşünas yoxlaması tələb olunur</Badge>
      <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
        İstifadə Şərtləri
      </h1>
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9 shadow-[var(--shadow-soft)] space-y-5 text-sm leading-relaxed text-[var(--text)]">
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            1. Platformanın rolu
          </h2>
          <p className="text-[var(--text-muted)]">
            Pawradise elan sahibləri, sığınacaqlar və sahiblənmək istəyən şəxslər arasında
            vasitəçi rəqəmsal platformadır. Sahiblənmə qərarı və təhvil prosesi tərəflərin
            qarşılıqlı razılığı ilə həyata keçirilir.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            2. Demo rejimi və məhdudiyyətlər
          </h2>
          <p className="text-[var(--text-muted)]">
            &quot;DEMO&quot; nişanlı elanlar, qaydaya əsaslanan uyğunluq tövsiyələri və demo ianə
            bölməsi real tibbi/hüquqi məsləhət və ya real ödəniş əməliyyatı hesab olunmur.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-[var(--primary)]">
            3. Hüquqi qeyd
          </h2>
          <p className="text-[var(--text-muted)]">
            Bu sənəd platformanın ilkin nümunə mətnidir və canlı istifadədən əvvəl
            Azərbaycan Respublikası qanunvericiliyinə uyğunluq baxımından hüquqşünas
            tərəfindən təsdiqlənməlidir.
          </p>
        </section>
      </div>
    </article>
  );
}
