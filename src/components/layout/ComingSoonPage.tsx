import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { PawIcon } from "@/components/ui/AnimalIcons";
import { az } from "@/lib/i18n";

interface ComingSoonPageProps {
  title: string;
  phaseLabel: string;
  description?: string;
}

export function ComingSoonPage({
  title,
  phaseLabel,
  description = az.ui.comingSoonDescription,
}: ComingSoonPageProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-10 shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
          <PawIcon size={32} />
        </div>
        <div className="mt-5 flex justify-center">
          <Badge status="demo">{phaseLabel}</Badge>
        </div>
        <h1 className="mt-4 font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
          {description}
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
