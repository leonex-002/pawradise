"use client";

import * as React from "react";
import Image from "next/image";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { getEconomicRegions } from "@/lib/data/regions";
import type { LostFoundItem } from "@/types/animal";
import type { PotentialLostFoundMatch } from "@/lib/data/community";
import { formatAzDate } from "@/lib/i18n";

interface LostFoundBoardProps {
  initialItems: LostFoundItem[];
  matches: PotentialLostFoundMatch[];
}

export function LostFoundBoard({ initialItems, matches }: LostFoundBoardProps) {
  const { showToast } = useToast();
  const regions = React.useMemo(() => getEconomicRegions(), []);
  const [items, setItems] = React.useState(initialItems);
  const [tab, setTab] = React.useState("all");
  const [reportModalOpen, setReportModalOpen] = React.useState(false);

  const [form, setForm] = React.useState({
    type: "lost" as "lost" | "found",
    species: "dog" as "dog" | "cat" | "other",
    petName: "",
    regionId: "baki",
    approxArea: "",
    colorMarkings: "",
    rewardText: "",
  });

  const filtered = React.useMemo(() => {
    if (tab === "lost") return items.filter((i) => i.type === "lost");
    if (tab === "found") return items.filter((i) => i.type === "found");
    return items;
  }, [items, tab]);

  const handleMarkReunited = async (id: string, name: string) => {
    try {
      await fetch(`/api/lost-found/${id}`, { method: "PATCH" });
    } catch {
      // Demo elementlər üçün lokal yeniləmə davam edir
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "reunited" } : item
      )
    );
    showToast(`Gözəl xəbər! ${name} ailəsinə qovuşdu kimi işarələndi.`, "success");
  };

  const handleCreateMock = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.petName.trim() || !form.approxArea.trim()) return;
    const region = regions.find((r) => r.id === form.regionId);
    const districtName = region?.districts[0]?.name ?? "Nərimanov";
    const today = new Date().toISOString().slice(0, 10);

    let persistedId = `lf-local-${Date.now()}`;
    let savedToServer = false;

    try {
      const res = await fetch("/api/lost-found", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingType: form.type,
          species: form.species,
          petName: form.petName.trim(),
          breed: "Qarışıq cins",
          colorMarkings:
            form.colorMarkings.trim() || "Fərqləndirici əlamət qeyd olunub",
          regionId: form.regionId,
          districtName,
          approxArea: form.approxArea.trim(),
          lastSeenDate: today,
          rewardText: form.rewardText.trim() || undefined,
          contactLabel: "Pawradise istifadəçisi",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item?: { id?: string } };
        if (data.item?.id) persistedId = data.item.id;
        savedToServer = true;
      } else if (res.status === 401) {
        showToast(
          "Daimi saxlanılması üçün hesabınıza daxil olun (hazırda önizləmə əlavə edildi).",
          "info"
        );
      }
    } catch {
      // ignore offline error
    }

    const newItem: LostFoundItem = {
      id: persistedId,
      type: form.type,
      species: form.species,
      petName: form.petName.trim(),
      breed: savedToServer ? "İstifadəçi elanı" : "Önizləmə (girişsiz)",
      colorMarkings: form.colorMarkings.trim() || "Fərqləndirici əlamət qeyd olunub",
      regionId: form.regionId,
      regionName: region?.name ?? "Bakı",
      districtName,
      approxArea: `${form.approxArea.trim()} (~1.5 km təxmini sahə)`,
      approxLat: region?.centerLat ?? 40.4093,
      approxLng: region?.centerLng ?? 49.8671,
      lastSeenDate: today,
      rewardText: form.rewardText.trim() || undefined,
      status: "open",
      photoUrl:
        form.species === "cat"
          ? "/images/demo/shirin.webp"
          : form.species === "other"
            ? "/images/demo/beyaz.webp"
            : "/images/demo/pamuq.webp",
      photoAlt: `${form.petName} — Pawradise`,
      demoContactLabel: savedToServer
        ? "Pawradise hesabı ilə təsdiqlənib"
        : "Nümunə İstifadəçi • +994 00 000 00 00",
      isDemo: !savedToServer,
    };

    setItems((prev) => [newItem, ...prev]);
    setReportModalOpen(false);
    setForm({
      type: "lost",
      species: "dog",
      petName: "",
      regionId: "baki",
      approxArea: "",
      colorMarkings: "",
      rewardText: "",
    });
    if (savedToServer) {
      showToast("İtmiş / tapılmış elanınız canlı lövhəyə əlavə edildi!", "success");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap gap-2">
            <Badge status="lost">İtmiş və tapılmış heyvanlar</Badge>
            <Badge status="demo">Avtomatik uyğunluq təklifi</Badge>
          </div>
          <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
            İtmiş dostlarımızın evə qayıtmasına kömək edək
          </h1>
          <p className="text-base text-[var(--text-muted)]">
            Eyni bölgə və növ üzrə itmiş və tapılmış elanlar sistem tərəfindən
            avtomatik müqayisə edilərək ehtimal olunan uyğunluq kimi göstərilir.
          </p>
        </div>

        <Button
          variant="accent"
          size="md"
          onClick={() => setReportModalOpen(true)}
          leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}
        >
          İtmiş / Tapılmış elan əlavə et
        </Button>
      </header>

      {/* Avtomatik uyğunluq təklifi paneli */}
      {matches.length > 0 && (
        <section className="rounded-[24px] border border-[var(--accent)]/40 bg-[var(--accent-soft)]/50 dark:bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#9A4E10] dark:text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-heading text-xl font-bold text-[var(--text)]">
              Ehtimal olunan uyğunluqlar ({matches.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {matches.map((match) => (
              <div
                key={`${match.lost.id}-${match.found.id}`}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm space-y-2"
              >
                <p className="text-xs font-semibold text-[var(--primary)]">
                  {match.reason}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge status="lost">İtmiş: {match.lost.petName}</Badge>
                  <span aria-hidden="true">↔</span>
                  <Badge status="available">Tapılmış: {match.found.petName}</Badge>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Əlamətlər: {match.lost.colorMarkings} / {match.found.colorMarkings}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filtr tabları */}
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: "all", label: "Hamısı", badge: items.length },
          {
            id: "lost",
            label: "İtmiş heyvanlar",
            badge: items.filter((i) => i.type === "lost").length,
          },
          {
            id: "found",
            label: "Tapılmış heyvanlar",
            badge: items.filter((i) => i.type === "found").length,
          },
        ]}
      />

      {/* Siyahı */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]"
          >
            <div className="relative aspect-[4/3] w-full bg-[var(--primary-soft)]/50">
              <Image
                src={item.photoUrl}
                alt={item.photoAlt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                {item.status === "reunited" ? (
                  <Badge status="adopted">Tapıldı — Evdə!</Badge>
                ) : item.type === "lost" ? (
                  <Badge status="lost">İtmiş heyvan</Badge>
                ) : (
                  <Badge status="available">Tapılmış heyvan</Badge>
                )}
                <Badge status="demo">DEMO</Badge>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div className="space-y-2">
                <h3 className="font-heading text-xl font-bold text-[var(--text)]">
                  {item.petName}
                </h3>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {item.breed}
                </p>
                <p className="text-sm text-[var(--text)]">{item.colorMarkings}</p>

                <ul className="space-y-1.5 pt-1 text-xs text-[var(--text-muted)]">
                  <li className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    <span>
                      {item.regionName}, {item.approxArea}
                    </span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    <span>Son görülmə: {formatAzDate(item.lastSeenDate)}</span>
                  </li>
                </ul>

                {item.rewardText && (
                  <p className="rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[#9A4E10] dark:text-[var(--accent)]">
                    Mükafat: {item.rewardText}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">
                  {item.demoContactLabel}
                </span>
                {item.status === "open" && (
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => handleMarkReunited(item.id, item.petName)}
                    leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    Tapıldı
                  </Button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Yeni elan modalı (Mock) */}
      <Modal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="İtmiş / Tapılmış elan paylaş (Demo)"
        description="Dəqiq ev ünvanı əvəzinə yalnız təxmini ərazi qeyd edin."
      >
        <form onSubmit={handleCreateMock} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Elan növü</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as "lost" | "found" })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
              >
                <option value="lost">İtmiş heyvan</option>
                <option value="found">Tapılmış heyvan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Heyvan növü</label>
              <select
                value={form.species}
                onChange={(e) => setForm({ ...form, species: e.target.value as "dog" | "cat" | "other" })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
              >
                <option value="dog">İt</option>
                <option value="cat">Pişik</option>
                <option value="other">Digər</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Heyvanın adı və ya qısa başlıq *</label>
            <input
              type="text"
              required
              value={form.petName}
              onChange={(e) => setForm({ ...form, petName: e.target.value })}
              placeholder="Məs. Məstan və ya Tapılmış bala it"
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">İqtisadi rayon</label>
              <select
                value={form.regionId}
                onChange={(e) => setForm({ ...form, regionId: e.target.value })}
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Təxmini ərazi *</label>
              <input
                type="text"
                required
                value={form.approxArea}
                onChange={(e) => setForm({ ...form, approxArea: e.target.value })}
                placeholder="Məs. Gənclik parkı ətrafı"
                className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Fərqləndirici əlamətlər</label>
            <textarea
              rows={2}
              value={form.colorMarkings}
              onChange={(e) => setForm({ ...form, colorMarkings: e.target.value })}
              placeholder="Rəngi, xaltası, ləkələri..."
              className="w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] p-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setReportModalOpen(false)}>
              Ləğv et
            </Button>
            <Button type="submit" variant="primary">
              Elanı paylaş (Demo)
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
