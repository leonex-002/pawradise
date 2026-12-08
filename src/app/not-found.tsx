import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PawIcon } from "@/components/ui/AnimalIcons";
import { az } from "@/lib/i18n";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-10 shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
          <PawIcon size={34} />
        </div>
        <p className="mt-4 text-sm font-bold tracking-widest text-[var(--accent)]">
          404
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-[var(--text)]">
          {az.ui.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
          {az.ui.notFoundDescription}
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{az.ui.backHome}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
