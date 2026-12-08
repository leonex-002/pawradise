import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/admin/auth";
import { getEconomicRegions } from "@/lib/data/regions";
import {
  AdminShellClient,
  type AdminAnimalRow,
  type AdminApplicationRow,
  type AdminAuditRow,
  type AdminBreedRow,
  type AdminReportRow,
  type AdminShelterRow,
  type AdminUserRow,
} from "@/components/admin/AdminShellClient";
import type { RegionAnalyticsRow } from "@/components/admin/AdminRegionChart";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const auth = await requireAdminUser();
  if (!auth) {
    redirect("/admin/login");
  }

  const regions = getEconomicRegions();
  const regionMap = new Map(regions.map((r) => [r.id, r.name]));

  const [
    animalsRes,
    reportsRes,
    sheltersRes,
    applicationsRes,
    usersRes,
    breedsRes,
    auditsRes,
  ] = await Promise.all([
    auth.supabase
      .from("animals")
      .select("id, name, species, breed, region_id, status, is_demo, created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(200),
    auth.supabase
      .from("reports")
      .select("id, target_type, reason, comment, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    auth.supabase
      .from("shelters")
      .select("id, name, region_id, verified, is_demo")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
    auth.supabase
      .from("adoption_applications")
      .select("id, full_name, status, created_at, animals(name)")
      .order("created_at", { ascending: false })
      .limit(100),
    auth.supabase
      .from("profiles")
      .select("id, full_name, phone, is_blocked, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    auth.supabase
      .from("breeds")
      .select("id, species_id, name_az")
      .order("name_az", { ascending: true }),
    auth.supabase
      .from("audit_logs")
      .select("id, action, entity_type, entity_id, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const initialAnimals: AdminAnimalRow[] = (animalsRes.data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    species: String(row.species),
    breed: String(row.breed),
    regionName: regionMap.get(String(row.region_id)) ?? String(row.region_id),
    status: String(row.status),
    isDemo: Boolean(row.is_demo),
    createdAt: String(row.created_at),
  }));

  // 14 iqtisadi rayon üzrə statistika
  const regionStats: RegionAnalyticsRow[] = regions.map((region) => {
    const matching = (animalsRes.data ?? []).filter(
      (a) => a.region_id === region.id
    );
    return {
      regionName: region.name.replace(" iqtisadi rayonu", ""),
      active: matching.filter((a) =>
        ["available", "urgent", "foster"].includes(String(a.status))
      ).length,
      adopted: matching.filter((a) => a.status === "adopted").length,
      pending: matching.filter((a) => a.status === "pending").length,
    };
  });

  const initialReports: AdminReportRow[] = (reportsRes.data ?? []).map((row) => ({
    id: String(row.id),
    targetType: String(row.target_type),
    reason: String(row.reason),
    comment: String(row.comment ?? ""),
    status: String(row.status),
    createdAt: String(row.created_at),
  }));

  const initialShelters: AdminShelterRow[] = (sheltersRes.data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    regionName: regionMap.get(String(row.region_id)) ?? String(row.region_id),
    verified: Boolean(row.verified),
    isDemo: Boolean(row.is_demo),
  }));

  const initialApplications: AdminApplicationRow[] = (
    applicationsRes.data ?? []
  ).map((row) => {
    const animalRaw = Array.isArray(row.animals) ? row.animals[0] : row.animals;
    return {
      id: String(row.id),
      animalName: String(animalRaw?.name ?? "Elan"),
      applicantName: String(row.full_name ?? "Namizəd"),
      status: String(row.status),
      createdAt: String(row.created_at),
    };
  });

  const initialUsers: AdminUserRow[] = (usersRes.data ?? []).map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name ?? ""),
    phone: String(row.phone ?? ""),
    isBlocked: Boolean(row.is_blocked),
    createdAt: String(row.created_at),
  }));

  const initialBreeds: AdminBreedRow[] = (breedsRes.data ?? []).map((row) => ({
    id: String(row.id),
    speciesId: String(row.species_id),
    nameAz: String(row.name_az),
  }));

  const initialAudits: AdminAuditRow[] = (auditsRes.data ?? []).map((row) => ({
    id: String(row.id),
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: row.entity_id ? String(row.entity_id) : null,
    createdAt: String(row.created_at),
  }));

  return (
    <AdminShellClient
      adminEmail={auth.user.email ?? "admin"}
      regionStats={regionStats}
      initialAnimals={initialAnimals}
      initialReports={initialReports}
      initialShelters={initialShelters}
      initialApplications={initialApplications}
      initialUsers={initialUsers}
      initialBreeds={initialBreeds}
      initialAudits={initialAudits}
    />
  );
}
