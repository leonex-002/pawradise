"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileText,
  Flag,
  LogOut,
  PawPrint,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import {
  AdminRegionChart,
  type RegionAnalyticsRow,
} from "@/components/admin/AdminRegionChart";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

export interface AdminAnimalRow {
  id: string;
  name: string;
  species: string;
  breed: string;
  regionName: string;
  status: string;
  isDemo: boolean;
  createdAt: string;
}

export interface AdminReportRow {
  id: string;
  targetType: string;
  reason: string;
  comment: string;
  status: string;
  createdAt: string;
}

export interface AdminShelterRow {
  id: string;
  name: string;
  regionName: string;
  verified: boolean;
  isDemo: boolean;
}

export interface AdminApplicationRow {
  id: string;
  animalName: string;
  applicantName: string;
  status: string;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  fullName: string;
  phone: string;
  isBlocked: boolean;
  createdAt: string;
}

export interface AdminBreedRow {
  id: string;
  speciesId: string;
  nameAz: string;
}

export interface AdminAuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}

interface AdminShellClientProps {
  adminEmail: string;
  regionStats: RegionAnalyticsRow[];
  initialAnimals: AdminAnimalRow[];
  initialReports: AdminReportRow[];
  initialShelters: AdminShelterRow[];
  initialApplications: AdminApplicationRow[];
  initialUsers: AdminUserRow[];
  initialBreeds: AdminBreedRow[];
  initialAudits: AdminAuditRow[];
}

type AdminSection =
  | "analytics"
  | "moderation"
  | "reports"
  | "shelters"
  | "applications"
  | "breeds"
  | "users"
  | "audit";

export function AdminShellClient({
  adminEmail,
  regionStats,
  initialAnimals,
  initialReports,
  initialShelters,
  initialApplications,
  initialUsers,
  initialBreeds,
  initialAudits,
}: AdminShellClientProps) {
  const router = useRouter();
  const [section, setSection] = React.useState<AdminSection>("analytics");
  const [animals, setAnimals] = React.useState(initialAnimals);
  const [reports, setReports] = React.useState(initialReports);
  const [shelters, setShelters] = React.useState(initialShelters);
  const [users, setUsers] = React.useState(initialUsers);
  const [breeds, setBreeds] = React.useState(initialBreeds);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  // Yeni cins formu
  const [newBreedSpecies, setNewBreedSpecies] = React.useState<
    "dog" | "cat" | "bird" | "rabbit" | "other"
  >("dog");
  const [newBreedName, setNewBreedName] = React.useState("");

  // Demo təmizləmə təsdiqi
  const [demoConfirm, setDemoConfirm] = React.useState("");
  const [purgingDemo, setPurgingDemo] = React.useState(false);

  const pendingCount = animals.filter((a) => a.status === "pending").length;
  const openReportsCount = reports.filter((r) => r.status === "open").length;
  const demoCount = animals.filter((a) => a.isDemo).length;

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleModerateAnimal = async (
    id: string,
    action: "approve" | "urgent" | "reject" | "soft_delete"
  ) => {
    const res = await fetch("/api/admin/animals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      notify("Əməliyyat yerinə yetirilə bilmədi.");
      return;
    }
    if (action === "soft_delete") {
      setAnimals((prev) => prev.filter((a) => a.id !== id));
      notify("Elan silindi və audit jurnalına yazıldı.");
    } else {
      const nextStatus =
        action === "approve"
          ? "available"
          : action === "urgent"
            ? "urgent"
            : "rejected";
      setAnimals((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a))
      );
      notify("Elan statusu yeniləndi.");
    }
    router.refresh();
  };

  const handleReportAction = async (
    id: string,
    status: "resolved" | "dismissed"
  ) => {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      notify("Şikayət yeniləndi.");
    }
  };

  const handleToggleShelter = async (id: string, nextVerified: boolean) => {
    const res = await fetch("/api/admin/shelters", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, verified: nextVerified }),
    });
    if (res.ok) {
      setShelters((prev) =>
        prev.map((s) => (s.id === id ? { ...s, verified: nextVerified } : s))
      );
      notify("Sığınacaq təsdiq statusu yeniləndi.");
    }
  };

  const handleToggleBlockUser = async (userId: string, isBlocked: boolean) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isBlocked }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isBlocked } : u))
      );
      notify(isBlocked ? "İstifadəçi bloklandı." : "Blok qaldırıldı.");
    }
  };

  const handleAddBreed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newBreedName.trim().length < 2) return;
    const res = await fetch("/api/admin/breeds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        speciesId: newBreedSpecies,
        nameAz: newBreedName.trim(),
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        breed?: { id: string; species_id: string; name_az: string };
      };
      if (data.breed) {
        setBreeds((prev) => [
          {
            id: data.breed!.id,
            speciesId: data.breed!.species_id,
            nameAz: data.breed!.name_az,
          },
          ...prev,
        ]);
      }
      setNewBreedName("");
      notify("Yeni cins əlavə edildi.");
    }
  };

  const handleDeleteBreed = async (id: string) => {
    const res = await fetch(`/api/admin/breeds?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setBreeds((prev) => prev.filter((b) => b.id !== id));
      notify("Cins silindi.");
    }
  };

  const handlePurgeDemo = async () => {
    if (demoConfirm.trim() !== "DEMO SİL") return;
    setPurgingDemo(true);
    try {
      const res = await fetch("/api/admin/demo-cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DEMO SİL" }),
      });
      if (res.ok) {
        setAnimals((prev) => prev.filter((a) => !a.isDemo));
        setShelters((prev) => prev.filter((s) => !s.isDemo));
        setDemoConfirm("");
        notify("Bütün demo məlumatlar təmizləndi və audit jurnalına yazıldı.");
        router.refresh();
      }
    } finally {
      setPurgingDemo(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: Array<{
    key: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: "analytics", label: "Statistika (14 region)", icon: BarChart3 },
    {
      key: "moderation",
      label: "Elan moderasiyası",
      icon: PawPrint,
      badge: pendingCount,
    },
    {
      key: "reports",
      label: "Şikayətlər",
      icon: Flag,
      badge: openReportsCount,
    },
    { key: "shelters", label: "Sığınacaqlar", icon: Building2 },
    { key: "applications", label: "Müraciətlər", icon: FileText },
    { key: "breeds", label: "Cinslər", icon: Tag },
    { key: "users", label: "İstifadəçilər", icon: Users },
    { key: "audit", label: "Audit jurnalı", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-12">
      {/* Sol menyu (tam təcrid olunmuş) */}
      <aside className="border-b border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-3 lg:border-b-0 lg:border-r xl:col-span-2">
        <div className="flex items-center gap-2.5 pb-5 border-b border-[var(--border)]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-white dark:text-[#121A16]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-base font-bold truncate">
              Pawradise İdarəetmə
            </p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              {adminEmail}
            </p>
          </div>
        </div>

        <nav className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSection(item.key)}
                className={cn(
                  "flex min-h-[42px] items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer lg:w-full",
                  active
                    ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                    : "text-[var(--text)] hover:bg-[var(--primary-soft)]/60"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="rounded-full bg-[var(--status-urgent)] px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold text-[var(--status-urgent)] hover:bg-[var(--status-urgent)]/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Təhlükəsiz çıxış</span>
          </button>
        </div>
      </aside>

      {/* Əsas məzmun */}
      <main className="p-5 sm:p-8 lg:col-span-9 xl:col-span-10 space-y-6">
        {statusMessage && (
          <div
            role="status"
            className="rounded-2xl border border-[var(--primary)]/40 bg-[var(--primary-soft)] px-4 py-3 text-sm font-semibold text-[var(--primary)]"
          >
            {statusMessage}
          </div>
        )}

        {/* 1. Statistika (14 region) */}
        {section === "analytics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Cəmi elan", value: animals.length },
                { label: "Gözləyən moderasiya", value: pendingCount },
                { label: "Açıq şikayət", value: openReportsCount },
                { label: "Demo elan sayı", value: demoCount },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                >
                  <p className="text-xs font-semibold text-[var(--text-muted)]">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-serif text-3xl font-bold text-[var(--primary)]">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-serif text-xl font-bold">
                Azərbaycanın 14 iqtisadi rayonu üzrə elan statistikası
              </h2>
              <p className="mt-1 mb-5 text-xs text-[var(--text-muted)]">
                Aktiv, sahibləndirilmiş və moderasiyada gözləyən elan bölgüsü
              </p>
              <AdminRegionChart data={regionStats} />
            </div>

            {/* Demo məlumatları sil bloku */}
            <div className="rounded-3xl border border-[var(--status-urgent)]/35 bg-[var(--status-urgent-soft)] p-6 space-y-3">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-[var(--status-urgent)]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                <span>Demo məlumatları sil</span>
              </div>
              <p className="text-xs text-[var(--text)]">
                Canlı yayına keçərkən bütün <code>is_demo = TRUE</code> demo
                elanları, demo sığınacaqları və demo kampaniyaları tək kliklə
                təmizləyə bilərsiniz. Təsdiq üçün <strong>DEMO SİL</strong>{" "}
                yazın:
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={demoConfirm}
                  onChange={(e) => setDemoConfirm(e.target.value)}
                  placeholder="DEMO SİL"
                  className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm"
                />
                <button
                  type="button"
                  disabled={demoConfirm.trim() !== "DEMO SİL" || purgingDemo}
                  onClick={handlePurgeDemo}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--status-urgent)] px-5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {purgingDemo ? "Təmizlənir..." : "Demo məlumatları sil"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Elan Moderasiyası */}
        {section === "moderation" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-serif text-xl font-bold mb-4">
              Elan moderasiya növbəsi ({animals.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 pr-4">Ad / Cins</th>
                    <th className="py-2.5 pr-4">Region</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Əməliyyat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {animals.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold">
                          {a.name}{" "}
                          {a.isDemo && (
                            <span className="ml-1 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold">
                              DEMO
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {a.species} • {a.breed}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs">{a.regionName}</td>
                      <td className="py-3 pr-4 text-xs font-semibold">
                        {a.status}
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleModerateAnimal(a.id, "approve")}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)] cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Təsdiqlə
                          </button>
                          <button
                            type="button"
                            onClick={() => handleModerateAnimal(a.id, "urgent")}
                            className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[#9A4E10] cursor-pointer"
                          >
                            Təcili
                          </button>
                          <button
                            type="button"
                            onClick={() => handleModerateAnimal(a.id, "reject")}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Rədd
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleModerateAnimal(a.id, "soft_delete")
                            }
                            className="rounded-full bg-[var(--status-urgent-soft)] px-3 py-1 text-xs font-semibold text-[var(--status-urgent)] cursor-pointer"
                          >
                            Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. Şikayətlər */}
        {section === "reports" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold">
              Şikayətlər ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Hazırda açıq şikayət yoxdur.
              </p>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        [{r.targetType}] {r.reason} — Status: {r.status}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {r.comment || "Əlavə qeyd yoxdur"}
                      </p>
                    </div>
                    {r.status === "open" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleReportAction(r.id, "resolved")}
                          className="rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#121A16] cursor-pointer"
                        >
                          Həll edildi
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReportAction(r.id, "dismissed")}
                          className="rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Rədd et
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Sığınacaqlar */}
        {section === "shelters" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold">
              Sığınacaqların təsdiqlənməsi ({shelters.length})
            </h2>
            {shelters.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-4"
              >
                <div>
                  <p className="text-sm font-semibold">{s.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {s.regionName} •{" "}
                    {s.verified ? "Təsdiqlənib" : "Təsdiq gözləyir"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleShelter(s.id, !s.verified)}
                  className="rounded-full border border-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-[var(--primary)] cursor-pointer"
                >
                  {s.verified ? "Təsdiqi götür" : "Təsdiqlə"}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 5. Müraciətlər */}
        {section === "applications" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold">
              Sahibləndirmə müraciətləri ({initialApplications.length})
            </h2>
            {initialApplications.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Hələ müraciət yoxdur.
              </p>
            ) : (
              initialApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] p-4 text-sm"
                >
                  <span>
                    <strong>{app.applicantName}</strong> → {app.animalName}
                  </span>
                  <span className="text-xs font-semibold text-[var(--primary)]">
                    {app.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* 6. Cinslər */}
        {section === "breeds" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-5">
            <h2 className="font-serif text-xl font-bold">
              Cins kataloqunun idarəetməsi ({breeds.length})
            </h2>
            <form onSubmit={handleAddBreed} className="flex flex-wrap gap-2">
              <select
                value={newBreedSpecies}
                onChange={(e) =>
                  setNewBreedSpecies(
                    e.target.value as "dog" | "cat" | "bird" | "rabbit" | "other"
                  )
                }
                className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
              >
                <option value="dog">İt</option>
                <option value="cat">Pişik</option>
                <option value="bird">Quş</option>
                <option value="rabbit">Dovşan</option>
                <option value="other">Digər</option>
              </select>
              <input
                type="text"
                value={newBreedName}
                onChange={(e) => setNewBreedName(e.target.value)}
                placeholder="Yeni cins adı (Azərbaycan dilində)"
                className="min-h-[42px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white dark:text-[#121A16] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Əlavə et
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {breeds.map((b) => (
                <span
                  key={b.id}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium"
                >
                  <span>
                    [{b.speciesId}] {b.nameAz}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteBreed(b.id)}
                    aria-label="Cinsi sil"
                    className="text-[var(--status-urgent)] cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 7. İstifadəçilər */}
        {section === "users" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold">
              İstifadəçilər ({users.length})
            </h2>
            {users.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Hələ qeydiyyatlı istifadəçi yoxdur.
              </p>
            ) : (
              users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-4"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {u.fullName || "Adsız istifadəçi"}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {u.phone || "Telefon qeyd olunmayıb"} •{" "}
                      {u.isBlocked ? "Bloklanıb" : "Aktiv"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleBlockUser(u.id, !u.isBlocked)}
                    className="rounded-full border border-[var(--status-urgent)] px-4 py-1.5 text-xs font-semibold text-[var(--status-urgent)] cursor-pointer"
                  >
                    {u.isBlocked ? "Bloku aç" : "Blokla"}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* 8. Silinməz Audit Jurnalı */}
        {section === "audit" && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold">
              Silinməz Audit Jurnalı ({initialAudits.length})
            </h2>
            {initialAudits.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Hələ audit qeydi yoxdur.
              </p>
            ) : (
              initialAudits.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs"
                >
                  <span>
                    <strong>{log.action}</strong> ({log.entityType})
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {log.createdAt.slice(0, 19).replace("T", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
