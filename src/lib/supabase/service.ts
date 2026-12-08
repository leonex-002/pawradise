import { createClient } from "@supabase/supabase-js";

/**
 * YALNIZ SERVER TƏRƏFİNDƏ İSTİFADƏ ÜÇÜN!
 * SUPABASE_SERVICE_ROLE_KEY heç vaxt brauzer koduna ötürülməməlidir.
 */
export function createSupabaseServiceClient() {
  if (typeof window !== "undefined") {
    throw new Error("Service client brauzerdə çağırıla bilməz.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
