"use client";

import * as React from "react";
import { HeartHandshake, Info, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { DonationCampaign } from "@/types/animal";
import { formatAzNumber } from "@/lib/i18n";

export function DonateDemoView({
  campaigns,
}: {
  campaigns: DonationCampaign[];
}) {
  const { showToast } = useToast();
  const [selectedAmount, setSelectedAmount] = React.useState(20);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Məcburi şəffaf DEMO banneri (Bölmə 12 & 16) */}
      <div
        role="note"
        className="flex items-start gap-3.5 rounded-[22px] border border-[var(--accent)]/50 bg-[var(--accent-soft)] p-5 text-sm text-[#7E3F0C] dark:text-[var(--accent)]"
      >
        <Info className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">
            Bu, demo rejimidir — real ödəniş qəbul edilmir və bank kartı məlumatı toplanmır.
          </p>
          <p className="mt-1 opacity-90">
            Aşağıdakı kampaniyalar və toplanan məbləğlər yalnız platforma nümayişi
            üçün nümunə (demo) göstəricilərdir. Real ödəniş yalnız yerli lisenziyalı
            ödəniş provayderi, hüquqi və vergi tələbləri tamamlandıqdan sonra aktivləşdirilir.
          </p>
        </div>
      </div>

      <header className="max-w-2xl space-y-2.5">
        <Badge status="demo">İanə sistemi — Demo rejim</Badge>
        <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
          Sığınacaqlara və xilasetmə fondlarına dəstək
        </h1>
        <p className="text-base text-[var(--text-muted)]">
          Hər kiçik dəstək daha çox sahibsiz heyvanın isti qida, peyvənd və baytar
          qayğısına çatmasına kömək edir.
        </p>
      </header>

      {/* Nümunə məbləğ seçici */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[var(--text-muted)] mr-1">
          Nümunə dəstək məbləği:
        </span>
        {[10, 20, 50, 100].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => setSelectedAmount(amount)}
            className={
              selectedAmount === amount
                ? "min-h-[44px] rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white dark:text-[#121A16] cursor-pointer"
                : "min-h-[44px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--text)] hover:border-[var(--primary)] cursor-pointer"
            }
          >
            {amount} AZN
          </button>
        ))}
      </div>

      {/* Kampaniya kartları */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {campaigns.map((camp) => {
          const pct = Math.min(100, Math.round((camp.raisedAzn / camp.goalAzn) * 100));

          return (
            <article
              key={camp.id}
              className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] space-y-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge status="available">{camp.category}</Badge>
                  <Badge status="demo">DEMO</Badge>
                </div>
                <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                  {camp.title}
                </h2>
                <p className="text-xs font-semibold text-[var(--primary)]">
                  {camp.shelterName} • {camp.regionName}
                </p>
                <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                  {camp.description}
                </p>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-[var(--bg)] p-4 border border-[var(--border)]/70 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="font-heading text-xl font-bold text-[var(--primary)]">
                      {formatAzNumber(camp.raisedAzn)} AZN
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      Hədəf: {formatAzNumber(camp.goalAzn)} AZN ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{camp.supportersCount} dəstəkçi (demo)</span>
                  </p>
                </div>

                <Button
                  variant="accent"
                  size="md"
                  className="w-full"
                  leftIcon={<HeartHandshake className="h-4 w-4" aria-hidden="true" />}
                  onClick={() =>
                    showToast(
                      `Demo rejim: ${selectedAmount} AZN nümunə dəstəyi simulyasiya edildi. Real ödəniş alınmadı.`,
                      "info"
                    )
                  }
                >
                  {selectedAmount} AZN simulyasiya et (Demo)
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
