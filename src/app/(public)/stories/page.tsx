import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { BeforeAfterStoryCard } from "@/components/community/BeforeAfterStoryCard";
import { getSuccessStories } from "@/lib/data/community";

export const metadata: Metadata = {
  title: "Uğur hekayələri",
  description:
    "Pawradise vasitəsilə yeni yuvasına qovuşmuş it və pişiklərin öncə/sonra uğur hekayələri.",
};

export default function StoriesPage() {
  const stories = getSuccessStories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="max-w-2xl space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge status="adopted">Uğur hekayələri</Badge>
          <Badge status="demo">Öncə / Sonra müqayisəsi</Badge>
        </div>
        <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
          Yuvasını tapan dostlarımızın hekayələri
        </h1>
        <p className="text-base text-[var(--text-muted)]">
          Şəkil üzərindəki sürüşdürücünü sola və sağa çəkərək xilas anı ilə yeni
          evdəki xoşbəxtliyi müqayisə edə bilərsiniz.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {stories.map((story) => (
          <BeforeAfterStoryCard key={story.id} story={story} />
        ))}
      </div>
    </div>
  );
}
