"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Heart,
  Home,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  PawPrint,
  PlusCircle,
  Settings,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import {
  RealtimeChatPanel,
  type ConversationSummary,
} from "@/components/chat/RealtimeChatPanel";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getDistrictsByRegion,
  getEconomicRegions,
} from "@/lib/data/regions";
import { formatAzDate } from "@/lib/i18n";
import { cn } from "@/lib/cn";

export interface DashboardListingItem {
  id: string;
  slug: string;
  name: string;
  species: string;
  breed: string;
  status: string;
  description: string;
  rescueStory: string;
  regionName: string;
  photoUrl: string;
  createdAt: string;
}

export interface DashboardFavoriteItem {
  animalId: string;
  slug: string;
  name: string;
  breed: string;
  status: string;
  regionName: string;
  photoUrl: string;
}

export interface DashboardApplicationItem {
  id: string;
  animalName: string;
  animalSlug: string;
  applicantName: string;
  housingType: string;
  reason: string;
  role: "sent" | "received";
  status: string;
  rejectionReason: string | null;
  meetingPlan: string | null;
  createdAt: string;
}

export interface DashboardNotificationItem {
  id: string;
  title: string;
  body: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface DashboardProfileData {
  email: string;
  fullName: string;
  phone: string;
  regionId: string;
  districtId: string;
  bio: string;
  showPhonePublicly: boolean;
  showEmailPublicly: boolean;
}

interface DashboardClientProps {
  currentUserId: string;
  profile: DashboardProfileData;
  initialListings: DashboardListingItem[];
  initialFavorites: DashboardFavoriteItem[];
  initialApplications: DashboardApplicationItem[];
  initialConversations: ConversationSummary[];
  initialNotifications: DashboardNotificationItem[];
}

type TabKey =
  | "overview"
  | "listings"
  | "favorites"
  | "applications"
  | "messages"
  | "notifications"
  | "settings";

const STATUS_BADGE_MAP: Record<
  string,
  { label: string; variant: "available" | "urgent" | "foster" | "adopted" | "demo" }
> = {
  pending: { label: "Yoxlanışdadır", variant: "foster" },
  available: { label: "Sahibləndirilə bilər", variant: "available" },
  urgent: { label: "Təcili yuva axtarır", variant: "urgent" },
  foster: { label: "Müvəqqəti himayə", variant: "foster" },
  reserved: { label: "Rezerv edilib", variant: "foster" },
  adopted: { label: "Sahibləndirildi", variant: "adopted" },
  rejected: { label: "Rədd edildi", variant: "urgent" },
};

const APPLICATION_STATUS_LABELS: Record<
  string,
  { label: string; status: "available" | "urgent" | "foster" | "adopted" | "neutral" }
> = {
  submitted: { label: "Göndərilib", status: "foster" },
  under_review: { label: "Baxılır", status: "foster" },
  accepted: { label: "Qəbul edildi", status: "available" },
  rejected: { label: "Rədd edildi", status: "urgent" },
  withdrawn: { label: "Geri çəkildi", status: "neutral" },
};

const POLITE_REJECTION_TEMPLATES = [
  "Marağınız və qayğınız üçün təşəkkür edirik. Hazırda heyvanın xüsusi ehtiyaclarına daha uyğun ev mühiti seçildi.",
  "Müraciətiniz üçün çox sağ olun. Bu dostumuz üçün artıq başqa bir ailə ilə görüş mərhələsinə keçmişik.",
  "Təşəkkür edirik! Heyvanın tək qalma saatları ilə bağlı tələblərinə görə bu dəfə təsdiq edə bilmədik.",
] as const;

export function DashboardClient({
  currentUserId,
  profile,
  initialListings,
  initialFavorites,
  initialApplications,
  initialConversations,
  initialNotifications,
}: DashboardClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const regions = React.useMemo(() => getEconomicRegions(), []);

  const [activeTab, setActiveTab] = React.useState<TabKey>("overview");
  const [listings, setListings] = React.useState(initialListings);
  const [favorites, setFavorites] = React.useState(initialFavorites);
  const [applications, setApplications] = React.useState(initialApplications);
  const [conversations, setConversations] = React.useState(initialConversations);
  const [notifications, setNotifications] = React.useState(initialNotifications);

  // Müraciət qəbul/rədd modalları
  const [acceptTarget, setAcceptTarget] =
    React.useState<DashboardApplicationItem | null>(null);
  const [meetingPlanInput, setMeetingPlanInput] = React.useState("");
  const [rejectTarget, setRejectTarget] =
    React.useState<DashboardApplicationItem | null>(null);
  const [rejectionInput, setRejectionInput] = React.useState<string>(
    POLITE_REJECTION_TEMPLATES[0]
  );
  const [updatingApp, setUpdatingApp] = React.useState(false);

  // Redaktə və silmə modalları
  const [editingListing, setEditingListing] =
    React.useState<DashboardListingItem | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");
  const [savingEdit, setSavingEdit] = React.useState(false);

  const [deleteTarget, setDeleteTarget] =
    React.useState<DashboardListingItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  // Parametrlər state-i
  const [profileForm, setProfileForm] = React.useState(profile);
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [newPassword, setNewPassword] = React.useState("");
  const [changingPassword, setChangingPassword] = React.useState(false);
  const [deleteAccountModal, setDeleteAccountModal] = React.useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("");

  const unreadCount = notifications.filter((n) => !n.readAt).length;
  const profileDistricts = React.useMemo(
    () => getDistrictsByRegion(profileForm.regionId),
    [profileForm.regionId]
  );

  const openEditModal = (item: DashboardListingItem) => {
    setEditingListing(item);
    setEditName(item.name);
    setEditDescription(item.description);
  };

  const handleSaveEdit = async () => {
    if (!editingListing) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/animals/${editingListing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          description: editDescription,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        showToast(data.error ?? "Elan yenilənə bilmədi.", "error");
        return;
      }
      setListings((prev) =>
        prev.map((item) =>
          item.id === editingListing.id
            ? { ...item, name: editName, description: editDescription }
            : item
        )
      );
      setEditingListing(null);
      showToast("Elan yeniləndi.", "success");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleMarkAdopted = async (item: DashboardListingItem) => {
    const res = await fetch(`/api/animals/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "adopted" }),
    });
    if (!res.ok) {
      showToast("Statusu yeniləmək mümkün olmadı.", "error");
      return;
    }
    setListings((prev) =>
      prev.map((l) => (l.id === item.id ? { ...l, status: "adopted" } : l))
    );
    showToast(
      `Təbriklər! ${item.name} sahibləndirildi — uğur hekayəsi bölməsində paylaşa bilərsiniz.`,
      "success"
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/animals/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Elanı silmək mümkün olmadı.", "error");
        return;
      }
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast("Elan siyahınızdan silindi.", "info");
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveFavorite = async (animalId: string) => {
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ animalId }),
    });
    if (res.ok) {
      setFavorites((prev) => prev.filter((f) => f.animalId !== animalId));
      showToast("Sevimlilərdən çıxarıldı.", "info");
    }
  };

  const handleMarkAllRead = async () => {
    const res = await fetch("/api/notifications", { method: "PATCH" });
    if (res.ok) {
      const now = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((n) => (n.readAt ? n : { ...n, readAt: now }))
      );
      showToast("Bütün bildirişlər oxunmuş kimi işarələndi.", "success");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profileForm.fullName,
          phone: profileForm.phone,
          regionId: profileForm.regionId || null,
          districtId: profileForm.districtId || null,
          bio: profileForm.bio,
          showPhonePublicly: profileForm.showPhonePublicly,
          showEmailPublicly: profileForm.showEmailPublicly,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(data.error ?? "Profil yadda saxlanılmadı.", "error");
        return;
      }
      showToast("Profil məlumatları yeniləndi!", "success");
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast("Yeni şifrə ən azı 8 simvol olmalıdır.", "error");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        showToast("Şifrə yenilənə bilmədi.", "error");
        return;
      }
      setNewPassword("");
      showToast("Şifrəniz uğurla dəyişdirildi.", "success");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleApplicationTransition = async (
    app: DashboardApplicationItem,
    nextStatus: "under_review" | "accepted" | "rejected" | "withdrawn",
    extra?: { meetingPlan?: string; rejectionReason?: string }
  ) => {
    setUpdatingApp(true);
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          meetingPlan: extra?.meetingPlan,
          rejectionReason: extra?.rejectionReason,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        conversationId?: string | null;
      };
      if (!res.ok) {
        showToast(data.error ?? "Status dəyişdirilə bilmədi.", "error");
        return;
      }

      setApplications((prev) =>
        prev.map((item) =>
          item.id === app.id
            ? {
                ...item,
                status: nextStatus,
                meetingPlan: extra?.meetingPlan ?? item.meetingPlan,
                rejectionReason: extra?.rejectionReason ?? item.rejectionReason,
              }
            : item
        )
      );

      if (nextStatus === "accepted") {
        setAcceptTarget(null);
        setMeetingPlanInput("");
        if (
          data.conversationId &&
          !conversations.some((c) => c.id === data.conversationId)
        ) {
          setConversations((prev) => [
            {
              id: data.conversationId!,
              animalId: null,
              animalName: app.animalName,
              otherPartyLabel: app.applicantName,
              blockedBy: null,
              updatedAt: new Date().toISOString(),
            },
            ...prev,
          ]);
        }
        showToast(
          "Müraciət qəbul edildi! Mesajlar bölməsində söhbət otağı açıldı.",
          "success"
        );
      } else if (nextStatus === "rejected") {
        setRejectTarget(null);
        showToast("Nəzakətli cavab müraciətçiyə göndərildi.", "info");
      } else if (nextStatus === "withdrawn") {
        showToast("Müraciətiniz geri çəkildi.", "info");
      } else {
        showToast("Müraciət baxış mərhələsinə keçirildi.", "info");
      }
    } finally {
      setUpdatingApp(false);
    }
  };

  const tabs: Array<{
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: "overview", label: "Ümumi baxış", icon: LayoutDashboard },
    { key: "listings", label: "Elanlarım", icon: PawPrint, badge: listings.length },
    { key: "favorites", label: "Sevimlilər", icon: Heart, badge: favorites.length },
    {
      key: "applications",
      label: "Müraciətlərim",
      icon: FileText,
      badge: applications.length,
    },
    {
      key: "messages",
      label: "Mesajlar",
      icon: MessageSquare,
      badge: conversations.length,
    },
    {
      key: "notifications",
      label: "Bildirişlər",
      icon: Bell,
      badge: unreadCount,
    },
    { key: "settings", label: "Parametrlər", icon: Settings },
  ];

  const inputClass =
    "min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] focus:border-[var(--primary)]";

  return (
    <div className="space-y-8">
      {/* Başlıq */}
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
            Şəxsi kabinet
          </span>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Salam, {profileForm.fullName || "Pawradise dostu"}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {profile.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/post-listing"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>Yeni elan paylaş</span>
          </Link>
          <Link
            href="/animals"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-semibold text-[var(--text)] hover:border-[var(--primary)]"
          >
            Elanlara bax
          </Link>
        </div>
      </div>

      {/* Tablar */}
      <div
        role="tablist"
        aria-label="İstifadəçi paneli bölmələri"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                active
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white dark:text-[#121A16]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)]/60"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span
                  className={cn(
                    "inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold",
                    active
                      ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#121A16]"
                      : "bg-[var(--primary-soft)] text-[var(--primary)]"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Ümumi baxış */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Elanlarım",
                value: listings.length,
                tab: "listings" as TabKey,
              },
              {
                label: "Sevimlilərim",
                value: favorites.length,
                tab: "favorites" as TabKey,
              },
              {
                label: "Müraciətlər",
                value: applications.length,
                tab: "applications" as TabKey,
              },
              {
                label: "Oxunmamış bildiriş",
                value: unreadCount,
                tab: "notifications" as TabKey,
              },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => setActiveTab(card.tab)}
                className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-xs hover:border-[var(--primary)] transition-colors cursor-pointer"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {card.label}
                </p>
                <p className="mt-2 font-serif text-3xl font-bold text-[var(--primary)]">
                  {card.value}
                </p>
              </button>
            ))}
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-serif text-lg font-bold text-[var(--text)]">
              Son fəaliyyətlər
            </h2>
            {notifications.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--text-muted)]">
                Hələ yeni fəaliyyət yoxdur. İlk elanınızı paylaşaraq və ya
                heyvanları sevimlilərə əlavə edərək başlaya bilərsiniz.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border)]">
                {notifications.slice(0, 5).map((item) => (
                  <li key={item.id} className="py-3">
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {item.body} • {formatAzDate(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Elanlarım */}
      {activeTab === "listings" && (
        <div className="space-y-4">
          {listings.length === 0 ? (
            <EmptyState
              title="Hələ paylaşdığınız elan yoxdur"
              description="Küçədə və ya müvəqqəti himayədə olan dostumuza yuva tapmaq üçün 6 addımda pulsuz elan yaradın."
              actionLabel="Elan yerləşdir"
              onAction={() => router.push("/post-listing")}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {listings.map((item) => {
                const badge = STATUS_BADGE_MAP[item.status] ?? {
                  label: item.status,
                  variant: "foster" as const,
                };
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs"
                  >
                    <div className="flex gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photoUrl}
                        alt={item.name}
                        className="h-24 w-24 shrink-0 rounded-2xl object-cover border border-[var(--border)]"
                      />
                      <div className="min-w-0 flex-1">
                        <Badge status={badge.variant}>{badge.label}</Badge>
                        <h3 className="mt-1.5 font-serif text-lg font-bold text-[var(--text)] truncate">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.breed} • {item.regionName}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(item)}
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Redaktə et</span>
                      </Button>

                      {item.status !== "adopted" && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => handleMarkAdopted(item)}
                        >
                          <Home className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Sahibləndirildi</span>
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-[var(--status-urgent)]"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sil</span>
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Sevimlilər */}
      {activeTab === "favorites" && (
        <div>
          {favorites.length === 0 ? (
            <EmptyState
              title="Sevimlilər siyahınız boşdur"
              description="Bəyəndiyiniz heyvan kartlarındakı ürək işarəsinə klikləyərək burada saxlaya bilərsiniz."
              actionLabel="Heyvanları kəşf et"
              onAction={() => router.push("/animals")}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((fav) => (
                <div
                  key={fav.animalId}
                  className="flex items-center gap-3.5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fav.photoUrl}
                    alt={fav.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/animals/${fav.slug}`}
                      className="font-serif text-base font-bold text-[var(--text)] hover:text-[var(--primary)] truncate block"
                    >
                      {fav.name}
                    </Link>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {fav.breed} • {fav.regionName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(fav.animalId)}
                    aria-label="Sevimlilərdən çıxar"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--status-urgent)] hover:bg-[var(--status-urgent)]/10 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Müraciətlərim */}
      {activeTab === "applications" && (
        <div>
          {applications.length === 0 ? (
            <EmptyState
              title="Hələ sahiblənmə müraciətiniz yoxdur"
              description="Göndərdiyiniz və elanlarınıza daxil olan bütün sahiblənmə müraciətləri burada görünəcək."
            />
          ) : (
            <div className="space-y-4">
              {applications.map((app) => {
                const st = APPLICATION_STATUS_LABELS[app.status] ?? {
                  label: app.status,
                  status: "neutral" as const,
                };
                const isActive =
                  app.status === "submitted" || app.status === "under_review";
                return (
                  <div
                    key={app.id}
                    className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge status={app.role === "sent" ? "foster" : "available"}>
                          {app.role === "sent" ? "Göndərdiyim" : "Gələn müraciət"}
                        </Badge>
                        <Badge status={st.status}>{st.label}</Badge>
                      </div>
                      <span className="text-xs text-[var(--text-muted)]">
                        {formatAzDate(app.createdAt)}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-serif text-lg font-bold">
                        <Link
                          href={`/animals/${app.animalSlug}`}
                          className="hover:text-[var(--primary)]"
                        >
                          {app.animalName}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Müraciətçi: {app.applicantName} • Yaşayış: {app.housingType}
                      </p>
                      <p className="mt-2 text-sm text-[var(--text)]">
                        {app.reason}
                      </p>
                      {app.meetingPlan && (
                        <p className="mt-2 rounded-xl bg-[var(--primary-soft)]/55 px-3 py-2 text-xs text-[var(--primary)]">
                          <strong>Görüş planı:</strong> {app.meetingPlan}
                        </p>
                      )}
                      {app.rejectionReason && (
                        <p className="mt-2 rounded-xl bg-[var(--status-urgent-soft)] px-3 py-2 text-xs text-[var(--status-urgent)]">
                          <strong>Cavab:</strong> {app.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
                      {app.role === "sent" && isActive && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={updatingApp}
                          onClick={() =>
                            handleApplicationTransition(app, "withdrawn")
                          }
                        >
                          Müraciəti geri çək
                        </Button>
                      )}

                      {app.role === "received" && app.status === "submitted" && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          disabled={updatingApp}
                          onClick={() =>
                            handleApplicationTransition(app, "under_review")
                          }
                        >
                          Baxılır et
                        </Button>
                      )}

                      {app.role === "received" && isActive && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            disabled={updatingApp}
                            onClick={() => setAcceptTarget(app)}
                          >
                            Qəbul et və söhbət aç
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-[var(--status-urgent)]"
                            disabled={updatingApp}
                            onClick={() => {
                              setRejectTarget(app);
                              setRejectionInput(POLITE_REJECTION_TEMPLATES[0]);
                            }}
                          >
                            Nəzakətli rədd
                          </Button>
                        </>
                      )}

                      {app.status === "accepted" && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => setActiveTab("messages")}
                        >
                          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Söhbətə keç</span>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Mesajlar (Supabase Realtime) */}
      {activeTab === "messages" && (
        <RealtimeChatPanel
          currentUserId={currentUserId}
          conversations={conversations}
        />
      )}

      {/* TAB 6: Bildirişlər */}
      {activeTab === "notifications" && (
        <div className="space-y-4">
          {unreadCount > 0 && (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Hamısını oxunmuş et</span>
              </Button>
            </div>
          )}

          {notifications.length === 0 ? (
            <EmptyState
              title="Bildiriş yoxdur"
              description="Elan statusu, müraciətlər və mesajlar haqqında yeniliklər burada əks olunacaq."
            />
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "rounded-2xl border p-4",
                    n.readAt
                      ? "border-[var(--border)] bg-[var(--surface)]"
                      : "border-[var(--primary)]/40 bg-[var(--primary-soft)]/45"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {n.title}
                    </p>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatAzDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {n.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: Parametrlər */}
      {activeTab === "settings" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7"
          >
            <h2 className="font-serif text-xl font-bold text-[var(--text)]">
              Profil və məxfilik tənzimləmələri
            </h2>

            <div>
              <label
                htmlFor="prof-name"
                className="mb-1.5 block text-sm font-semibold"
              >
                Ad və soyad
              </label>
              <input
                id="prof-name"
                type="text"
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="prof-phone"
                className="mb-1.5 block text-sm font-semibold"
              >
                Əlaqə telefonu (istəyə bağlı)
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+994 50 000 00 00"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prof-region"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  İqtisadi rayon
                </label>
                <select
                  id="prof-region"
                  value={profileForm.regionId}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      regionId: e.target.value,
                      districtId: "",
                    }))
                  }
                  className={inputClass}
                >
                  <option value="">Seçilməyib</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prof-district"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  İnzibati rayon
                </label>
                <select
                  id="prof-district"
                  value={profileForm.districtId}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      districtId: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  <option value="">Seçilməyib</option>
                  {profileDistricts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-bio"
                className="mb-1.5 block text-sm font-semibold"
              >
                Qısa təqdimat
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, bio: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.showPhonePublicly}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      showPhonePublicly: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                <span>Telefon nömrəmin elan səhifəsində görünməsinə icazə ver</span>
              </label>

              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.showEmailPublicly}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      showEmailPublicly: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                <span>E-poçt ünvanımın ictimai profildə görünməsinə icazə ver</span>
              </label>
            </div>

            <Button type="submit" disabled={savingProfile}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {savingProfile ? "Yadda saxlanılır..." : "Dəyişiklikləri saxla"}
              </span>
            </Button>
          </form>

          <div className="space-y-6 lg:col-span-5">
            <form
              onSubmit={handleChangePassword}
              className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <h3 className="font-serif text-lg font-bold">Şifrəni yenilə</h3>
              <div>
                <label
                  htmlFor="dash-new-pass"
                  className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]"
                >
                  Yeni şifrə (ən azı 8 simvol)
                </label>
                <input
                  id="dash-new-pass"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                disabled={changingPassword}
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>
                  {changingPassword ? "Yenilənir..." : "Şifrəni dəyiş"}
                </span>
              </Button>
            </form>

            <div className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
              <h3 className="font-serif text-lg font-bold">
                Məlumatlarım və məxfilik
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Hesabınıza aid profil, elan, sevimli və müraciət məlumatlarınızı
                istənilən vaxt JSON formatında yükləyə bilərsiniz.
              </p>
              <a
                href="/api/profile/export"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Məlumatlarımı JSON yüklə</span>
              </a>

              <div className="border-t border-[var(--border)] pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-[var(--status-urgent)]"
                  onClick={() => setDeleteAccountModal(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Hesabımı bağlamaq istəyirəm</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Müraciəti Qəbul Etmə Modalı */}
      <Modal
        open={Boolean(acceptTarget)}
        onClose={() => setAcceptTarget(null)}
        title="Müraciəti qəbul et və görüş planla"
      >
        <p className="text-sm text-[var(--text-muted)]">
          <strong>{acceptTarget?.applicantName}</strong> ilə{" "}
          <strong>{acceptTarget?.animalName}</strong> üçün real-time söhbət
          otağı avtomatik açılacaq.
        </p>
        <div className="mt-4">
          <label
            htmlFor="meeting-plan-input"
            className="mb-1.5 block text-sm font-semibold"
          >
            Görüş təklifi (istəyə bağlı)
          </label>
          <textarea
            id="meeting-plan-input"
            rows={3}
            value={meetingPlanInput}
            onChange={(e) => setMeetingPlanInput(e.target.value)}
            placeholder="Məs: Şənbə günü saat 15:00-da parkda tanışlıq görüşü edə bilərik."
            className={inputClass}
          />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setAcceptTarget(null)}
          >
            Ləğv et
          </Button>
          <Button
            type="button"
            disabled={updatingApp || !acceptTarget}
            onClick={() =>
              acceptTarget &&
              handleApplicationTransition(acceptTarget, "accepted", {
                meetingPlan: meetingPlanInput.trim() || undefined,
              })
            }
          >
            Qəbul et
          </Button>
        </div>
      </Modal>

      {/* Nəzakətli Rədd Şablonu Modalı */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Nəzakətli cavab göndər"
      >
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">
            Hazır nəzakətli şablonlardan birini seçin və ya öz qeydinizi yazın:
          </p>
          <div className="flex flex-col gap-2">
            {POLITE_REJECTION_TEMPLATES.map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => setRejectionInput(tpl)}
                className={cn(
                  "rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer",
                  rejectionInput === tpl
                    ? "border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--text)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                )}
              >
                {tpl}
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={rejectionInput}
            onChange={(e) => setRejectionInput(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setRejectTarget(null)}
          >
            Ləğv et
          </Button>
          <Button
            type="button"
            disabled={updatingApp || !rejectTarget}
            className="bg-[var(--status-urgent)]"
            onClick={() =>
              rejectTarget &&
              handleApplicationTransition(rejectTarget, "rejected", {
                rejectionReason: rejectionInput.trim(),
              })
            }
          >
            Cavabı göndər
          </Button>
        </div>
      </Modal>

      {/* Elan Redaktə Modalı */}
      <Modal
        open={Boolean(editingListing)}
        onClose={() => setEditingListing(null)}
        title="Elanı redaktə et"
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="edit-animal-name"
              className="mb-1.5 block text-sm font-semibold"
            >
              Heyvanın adı
            </label>
            <input
              id="edit-animal-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="edit-animal-desc"
              className="mb-1.5 block text-sm font-semibold"
            >
              Təsvir
            </label>
            <textarea
              id="edit-animal-desc"
              rows={4}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingListing(null)}
            >
              Ləğv et
            </Button>
            <Button
              type="button"
              disabled={savingEdit}
              onClick={handleSaveEdit}
            >
              {savingEdit ? "Saxlanılır..." : "Yadda saxla"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Elan Silmə Təsdiq Modalı */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Elanı silmək istədiyinizə əminsiniz?"
      >
        <p className="text-sm text-[var(--text-muted)]">
          <strong>{deleteTarget?.name}</strong> elanı ictimai siyahıdan və
          şəxsi panelinizdən qaldırılacaq.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteTarget(null)}
          >
            Ləğv et
          </Button>
          <Button
            type="button"
            disabled={deleting}
            className="bg-[var(--status-urgent)] hover:opacity-90"
            onClick={handleConfirmDelete}
          >
            {deleting ? "Silinir..." : "Bəli, elanı sil"}
          </Button>
        </div>
      </Modal>

      {/* Hesab Bağlama Təsdiq Modalı */}
      <Modal
        open={deleteAccountModal}
        onClose={() => {
          setDeleteAccountModal(false);
          setDeleteConfirmText("");
        }}
        title="Hesabın bağlanması təsdiqi"
      >
        <p className="text-sm text-[var(--text-muted)]">
          Təhlükəsizlik üçün hesabınızı deaktiv etmək və sessiyanı bağlamaq
          məqsədilə aşağıdakı xanaya <strong>SİL</strong> yazın.
        </p>
        <input
          type="text"
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value)}
          placeholder="SİL"
          className={`mt-4 ${inputClass}`}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDeleteAccountModal(false);
              setDeleteConfirmText("");
            }}
          >
            Ləğv et
          </Button>
          <Button
            type="button"
            disabled={deleteConfirmText.trim().toUpperCase() !== "SİL"}
            className="bg-[var(--status-urgent)]"
            onClick={async () => {
              const supabase = createSupabaseBrowserClient();
              if (supabase) {
                await supabase.auth.signOut();
              }
              setDeleteAccountModal(false);
              showToast(
                "Hesab bağlanma sorğunuz qeydə alındı və sessiya sonlandırıldı.",
                "info"
              );
              router.push("/");
              router.refresh();
            }}
          >
            Təsdiqlə və çıx
          </Button>
        </div>
      </Modal>
    </div>
  );
}
