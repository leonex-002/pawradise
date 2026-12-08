import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminAuthContext {
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;
  user: User;
}

/**
 * Server tərəfində sərt RBAC yoxlaması (yalnız 'admin' rolu).
 * Hər admin səhifəsi və hər /api/admin/* route handler daxilində çağırılır.
 */
export async function requireAdminUser(): Promise<AdminAuthContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (!roleRow) return null;

  return { supabase, user };
}

/**
 * Bütün admin əməliyyatlarını silinməz audit_logs cədvəlinə yazır.
 */
export async function recordAdminAudit(
  supabase: AdminAuthContext["supabase"],
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  await supabase.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
}
