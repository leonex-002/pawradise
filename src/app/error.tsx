"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { az } from "@/lib/i18n";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Pawradise səhifə xətası:", error.digest ?? error.message);
  }, [error]);

  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-10 shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--status-urgent-soft)] text-[var(--status-urgent)]">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-[var(--text)]">
          {az.ui.errorTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          {az.ui.errorDescription}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            variant="primary"
            onClick={reset}
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            {az.ui.retry}
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border)] px-5 py-2 text-sm font-semibold text-[var(--text)] hover:bg-[var(--primary-soft)]/60"
          >
            {az.ui.backHome}
          </Link>
        </div>
      </div>
    </section>
  );
}
