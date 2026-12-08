"use client";

import * as React from "react";
import { AlertTriangle, Building2, CheckCircle2, Phone } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { getDistrictsByRegion, getEconomicRegions } from "@/lib/data/regions";
import type { ShelterItem } from "@/types/animal";

export function EmergencyRescueForm({ shelters }: { shelters: ShelterItem[] }) {
  const { showToast } = useToast();
  const regions = React.useMemo(() => getEconomicRegions(), []);
  const [regionId, setRegionId] = React.useState("baki");
  const [districtId, setDistrictId] = React.useState("baki-nerimanov");
  const [phone, setPhone] = React.useState("");
  const [condition, setCondition] = React.useState("injured");
  const [details, setDetails] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const districts = React.useMemo(
    () => getDistrictsByRegion(regionId),
    [regionId]
  );

  const nearestShelters = React.useMemo(() => {
    const exact = shelters.filter((s) => s.regionId === regionId);
    return exact.length > 0 ? exact : shelters.slice(0, 2);
  }, [shelters, regionId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!phone.trim() || !details.trim()) return;

    try {
      const res = await fetch("/api/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regionId,
          districtId,
          contactPhone: phone.trim(),
          condition,
          details: details.trim(),
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(
          payload.error ?? "Təcili bildiriş göndərilə bilmədi. Məlumatları yoxlayın.",
          "error"
        );
        return;
      }
      setSubmitted(true);
      showToast(
        "Təcili xilasetmə müraciətiniz canlı bazaya qeydə alındı! Ən yaxın sığınacaqlarla əlaqə saxlaya bilərsiniz.",
        "success"
      );
    } catch {
      showToast("Şəbəkə xətası baş verdi. Yenidən cəhd edin.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Məcburi xəbərdarlıq banneri (Bölmə 12) */}
      <div
        role="note"
        className="flex items-start gap-3.5 rounded-[22px] border border-[var(--status-urgent)]/40 bg-[var(--status-urgent-soft)] p-5 text-sm text-[var(--status-urgent)]"
      >
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">
            Vacib qeyd: Bu platforma rəsmi dövlət təcili yardım xidmətinin əvəzi deyil.
          </p>
          <p className="mt-1 opacity-90">
            İnsan həyatı və ya yol təhlükəsizliyi üçün risk varsa, dərhal rəsmi təcili
            xidmətlərə müraciət edin. Bu forma yaxınlıqdakı heyvansevər könüllüləri və
            tərəfdaş sığınacaqları məlumatlandırmaq üçündür.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow-soft)]">
          <div className="flex flex-wrap gap-2">
            <Badge status="urgent">Təcili xilasetmə</Badge>
            <Badge status="available">Canlı bildiriş</Badge>
          </div>
          <h1 className="mt-3 font-heading text-3xl font-bold text-[var(--text)]">
            Zədəli və ya təhlükədə olan heyvan bildir
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Qısa formanı doldurun — seçdiyiniz bölgəyə ən yaxın sığınacaq və baytar
            məntəqələrinə avtomatik bildiriş gedəcək (24 saat cavabsız qalarsa təcili
            nəzarətə yönləndirilir).
          </p>

          {submitted ? (
            <div className="mt-6 rounded-2xl border border-[var(--status-available)]/30 bg-[var(--status-available-soft)] p-6 space-y-3">
              <div className="flex items-center gap-2 font-heading text-xl font-bold text-[var(--status-available)]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                <span>Təcili bildiriş qəbul edildi</span>
              </div>
              <p className="text-sm text-[var(--text)]">
                Təcili xilasetmə müraciətiniz bazaya qeydə alındı. Seçilən bölgə üzrə ən yaxın
                sığınacaqlarla əlaqə saxlaya və telefonunuzu açıq saxlaya bilərsiniz.
              </p>
              <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                Yeni bildiriş göndər
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    İqtisadi rayon *
                  </label>
                  <select
                    value={regionId}
                    onChange={(e) => {
                      const nextReg = e.target.value;
                      setRegionId(nextReg);
                      const firstDist = getDistrictsByRegion(nextReg)[0]?.id ?? "";
                      setDistrictId(firstDist);
                    }}
                    className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
                  >
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Şəhər / Rayon *
                  </label>
                  <select
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Əlaqə telefonu (məcburi) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+994 00 000 00 00"
                    className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Vəziyyət</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm"
                  >
                    <option value="injured">Zədəli / axsayır</option>
                    <option value="trapped">Qapalı yerdə qalıb</option>
                    <option value="puppy_kitten">Baxımsız bala heyvan</option>
                    <option value="other">Digər təcili hal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Təxmini yer və vəziyyət təsviri *
                </label>
                <textarea
                  rows={3}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Heyvanın olduğu təxmini ərazini və nəyə ehtiyacı olduğunu qısa yazın (şok təsvirlər olmadan)."
                  className="w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm"
                />
              </div>

              <Button type="submit" variant="danger" size="lg" className="w-full">
                Təcili bildiriş göndər (Demo)
              </Button>
            </form>
          )}
        </div>

        {/* Ən yaxın sığınacaqlar */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] space-y-4">
            <h2 className="font-heading text-xl font-bold text-[var(--text)] flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[var(--status-shelter)]" aria-hidden="true" />
              <span>Bölgə üzrə tərəfdaş mərkəzlər</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Seçilmiş iqtisadi rayona ən yaxın nümunə sığınacaqlar:
            </p>
            <div className="space-y-3">
              {nearestShelters.map((shelter) => (
                <div
                  key={shelter.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-1.5"
                >
                  <p className="font-heading text-base font-bold text-[var(--text)]">
                    {shelter.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {shelter.regionName} • {shelter.workingHours}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{shelter.demoPhone}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
