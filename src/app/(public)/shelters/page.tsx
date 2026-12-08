import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Clock,
  Compass,
  HeartHandshake,
  MapPin,
  Phone,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getShelters } from "@/lib/data/community";

export const metadata: Metadata = {
  title: "Sığınacaqlar — Azərbaycan Sığınacaq Kataloqu",
  description:
    "Azərbaycanın müxtəlif bölgələrində fəaliyyət göstərən təsdiqlənmiş heyvan sığınacaqları, ehtiyac siyahıları və əlaqə məlumatları.",
};

const speciesNames = {
  dog: "İt",
  cat: "Pişik",
  other: "Digər",
};

export default function SheltersPage() {
  const shelters = getShelters();

  const sheltersJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: shelters.map((shelter, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "LocalBusiness",
        name: shelter.name,
        description: shelter.description,
        address: {
          "@type": "PostalAddress",
          streetAddress: shelter.publicAddress,
          addressCountry: "AZ",
        },
        openingHours: shelter.workingHours,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sheltersJsonLd) }}
      />
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap gap-2">
            <Badge status="shelter">Azərbaycan sığınacaqları</Badge>
            <Badge status="demo">Nümunə kataloq (Demo)</Badge>
          </div>
          <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
            Tərəfdaş sığınacaqlar və qayğı mərkəzləri
          </h1>
          <p className="text-base text-[var(--text-muted)]">
            Sığınacaqlar üçün ictimai ünvan və iş saatları açıq göstərilir. Hər
            sığınacağın ehtiyac siyahısına baxaraq yem, ləvazimat və ya könüllü
            dəstəyi verə bilərsiniz.
          </p>
        </div>

        <Link
          href="/map?layer=shelter"
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors md:self-auto"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Xəritədə sığınacaqlar</span>
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shelters.map((shelter) => {
          const fillPct = Math.round((shelter.currentAnimals / shelter.capacity) * 100);

          return (
            <article
              key={shelter.id}
              className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)]"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--status-shelter-soft)] text-[var(--status-shelter)]">
                    <Building2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {shelter.verified && (
                      <Badge status="shelter">Təsdiqlənmiş</Badge>
                    )}
                    <Badge status="demo">DEMO</Badge>
                  </div>
                </div>

                <div>
                  <h2 className="font-heading text-xl font-bold text-[var(--text)] flex items-center gap-1.5">
                    <span>{shelter.name}</span>
                    {shelter.verified && (
                      <BadgeCheck
                        className="h-5 w-5 shrink-0 text-[var(--status-shelter)]"
                        aria-hidden="true"
                      />
                    )}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {shelter.description}
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-[var(--text-muted)]">
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    <span>{shelter.publicAddress}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    <span>{shelter.workingHours}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    <span>{shelter.demoPhone}</span>
                  </li>
                </ul>

                {/* Tutum göstəricisi */}
                <div className="rounded-2xl bg-[var(--bg)] p-3.5 border border-[var(--border)]/70">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--text-muted)]">Doluluq</span>
                    <span className="text-[var(--text)]">
                      {shelter.currentAnimals} / {shelter.capacity} heyvan ({fillPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-[var(--status-shelter)]"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {shelter.acceptedSpecies.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]"
                      >
                        {speciesNames[sp]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Ehtiyac siyahısı */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Cari ehtiyaclar
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {shelter.needs.map((need) => (
                      <span
                        key={need}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--text)]"
                      >
                        {need}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-2.5 pt-4 border-t border-[var(--border)]">
                <Link
                  href={`/map?region=${shelter.regionId}`}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-4 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-[#121A16] transition-colors"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Xəritədə bax</span>
                </Link>
                <Link
                  href="/donate"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-semibold text-[#222222] hover:bg-[var(--accent-hover)] transition-colors"
                >
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  <span>Dəstək</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
