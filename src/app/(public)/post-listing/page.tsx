import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PostListingWizard } from "@/components/post-listing/PostListingWizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Elan yerləşdir",
  description:
    "Azərbaycan üzrə sahibsiz heyvan üçün 6 addımda təhlükəsiz və pulsuz sahibləndirmə elanı paylaşın.",
};

export default async function PostListingPage() {
  const supabase = await createSupabaseServerClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--primary)]">
          Pulsuz sahibləndirmə • 6 addımlı bələdçi
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[var(--text)] sm:text-4xl">
          Yeni elan yerləşdirin
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Bütün şəkillərdən EXIF və GPS məlumatları avtomatik silinir, xəritədə
          isə yalnız ~1.5 km təxmini ərazi göstərilir.
        </p>
      </div>

      <PostListingWizard isAuthenticated={Boolean(user)} />
    </section>
  );
}
