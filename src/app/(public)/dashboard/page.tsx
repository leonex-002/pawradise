import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getEconomicRegions } from "@/lib/data/regions";
import {
  DashboardClient,
  type DashboardApplicationItem,
  type DashboardFavoriteItem,
  type DashboardListingItem,
  type DashboardNotificationItem,
} from "@/components/dashboard/DashboardClient";
import type { ConversationSummary } from "@/components/chat/RealtimeChatPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Şəxsi kabinet",
  description:
    "Elanlarınızı, sevimlilərinizi, sahiblənmə müraciətlərinizi və profil parametrlərinizi idarə edin.",
};

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?next=/dashboard");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const regions = getEconomicRegions();
  const regionNameById = new Map(regions.map((r) => [r.id, r.name]));

  const [
    profileRes,
    listingsRes,
    favoritesRes,
    applicationsRes,
    conversationsRes,
    notificationsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, phone, region_id, district_id, bio, show_phone_publicly, show_email_publicly"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("animals")
      .select(
        "id, slug, name, species, breed, status, description, rescue_story, region_id, created_at, animal_photos(public_url, is_primary)"
      )
      .eq("owner_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("favorites")
      .select(
        "animal_id, animals(slug, name, breed, status, region_id, animal_photos(public_url, is_primary))"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("adoption_applications")
      .select(
        "id, applicant_id, full_name, housing_type, reason, status, rejection_reason, meeting_plan, created_at, animals(name, slug)"
      )
      .or(`applicant_id.eq.${user.id},animal_owner_id.eq.${user.id}`)
      .order("created_at", { ascending: false }),
    supabase
      .from("conversations")
      .select("id, animal_id, participant_a, participant_b, blocked_by, updated_at, animals(name)")
      .or(`participant_a.eq.${user.id},participant_b.eq.${user.id}`)
      .order("updated_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("id, title, body, href, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const initialListings: DashboardListingItem[] = (listingsRes.data ?? []).map(
    (row) => {
      const photos = Array.isArray(row.animal_photos) ? row.animal_photos : [];
      const primary = photos.find((p) => p.is_primary) ?? photos[0];
      return {
        id: String(row.id),
        slug: String(row.slug),
        name: String(row.name),
        species: String(row.species),
        breed: String(row.breed),
        status: String(row.status),
        description: String(row.description),
        rescueStory: String(row.rescue_story ?? ""),
        regionName: regionNameById.get(String(row.region_id)) ?? "Azərbaycan",
        photoUrl: String(primary?.public_url ?? "/images/demo/pamuq.webp"),
        createdAt: String(row.created_at),
      };
    }
  );

  const initialFavorites: DashboardFavoriteItem[] = (favoritesRes.data ?? [])
    .map((row) => {
      const animalRaw = Array.isArray(row.animals)
        ? row.animals[0]
        : row.animals;
      if (!animalRaw) return null;
      const photos = Array.isArray(animalRaw.animal_photos)
        ? animalRaw.animal_photos
        : [];
      const primary = photos.find((p) => p.is_primary) ?? photos[0];
      return {
        animalId: String(row.animal_id),
        slug: String(animalRaw.slug),
        name: String(animalRaw.name),
        breed: String(animalRaw.breed),
        status: String(animalRaw.status),
        regionName:
          regionNameById.get(String(animalRaw.region_id)) ?? "Azərbaycan",
        photoUrl: String(primary?.public_url ?? "/images/demo/pamuq.webp"),
      };
    })
    .filter((item): item is DashboardFavoriteItem => item !== null);

  const initialApplications: DashboardApplicationItem[] = (
    applicationsRes.data ?? []
  ).map((row) => {
    const animalRaw = Array.isArray(row.animals) ? row.animals[0] : row.animals;
    return {
      id: String(row.id),
      animalName: String(animalRaw?.name ?? "Heyvan elanı"),
      animalSlug: String(animalRaw?.slug ?? ""),
      applicantName: String(row.full_name ?? "İstifadəçi"),
      housingType: String(row.housing_type ?? ""),
      reason: String(row.reason ?? ""),
      role: row.applicant_id === user.id ? "sent" : "received",
      status: String(row.status),
      rejectionReason: row.rejection_reason ? String(row.rejection_reason) : null,
      meetingPlan: row.meeting_plan ? String(row.meeting_plan) : null,
      createdAt: String(row.created_at),
    };
  });

  const initialConversations: ConversationSummary[] = (
    conversationsRes.data ?? []
  ).map((row) => {
    const animalRaw = Array.isArray(row.animals) ? row.animals[0] : row.animals;
    return {
      id: String(row.id),
      animalId: row.animal_id ? String(row.animal_id) : null,
      animalName: String(animalRaw?.name ?? "Sahiblənmə söhbəti"),
      otherPartyLabel:
        row.participant_a === user.id ? "Sahiblənmə namizədi" : "Elan sahibi",
      blockedBy: row.blocked_by ? String(row.blocked_by) : null,
      updatedAt: String(row.updated_at),
    };
  });

  const initialNotifications: DashboardNotificationItem[] = (
    notificationsRes.data ?? []
  ).map((row) => ({
    id: String(row.id),
    title: String(row.title),
    body: String(row.body ?? ""),
    link: row.href ? String(row.href) : null,
    readAt: row.read_at ? String(row.read_at) : null,
    createdAt: String(row.created_at),
  }));

  const fallbackName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <DashboardClient
        currentUserId={user.id}
        profile={{
          email: user.email ?? "",
          fullName: String(profileRes.data?.full_name ?? fallbackName),
          phone: String(profileRes.data?.phone ?? ""),
          regionId: String(profileRes.data?.region_id ?? ""),
          districtId: String(profileRes.data?.district_id ?? ""),
          bio: String(profileRes.data?.bio ?? ""),
          showPhonePublicly: Boolean(profileRes.data?.show_phone_publicly),
          showEmailPublicly: Boolean(profileRes.data?.show_email_publicly),
        }}
        initialListings={initialListings}
        initialFavorites={initialFavorites}
        initialApplications={initialApplications}
        initialConversations={initialConversations}
        initialNotifications={initialNotifications}
      />
    </section>
  );
}
