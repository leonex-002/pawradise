import * as React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PawradiseLogo } from "@/components/layout/PawradiseLogo";

interface AuthCardShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText: string;
  footerLinkHref: string;
  footerLinkLabel: string;
}

export function AuthCardShell({
  title,
  subtitle,
  children,
  footerText,
  footerLinkHref,
  footerLinkLabel,
}: AuthCardShellProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] lg:grid-cols-12">
        <div className="hidden flex-col justify-between bg-[var(--primary-soft)] p-8 lg:col-span-5 lg:flex">
          <div>
            <Link href="/" className="inline-block rounded-2xl">
              <PawradiseLogo size="md" />
            </Link>
            <h2 className="mt-6 font-serif text-2xl font-bold text-[var(--primary)]">
              Hər pəncəyə bir yuva, hər həyata bir ümid.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
              Pawradise hesabınızla elan paylaşa, sevimli dostlarınızı saxlaya,
              sahiblənmə müraciətlərinizi və mesajlarınızı bir yerdən izləyə
              bilərsiniz.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--primary)]/20 bg-[var(--surface)]/80 p-4 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2 font-semibold text-[var(--primary)]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Məxfiliyiniz qorunur</span>
            </div>
            <p className="mt-1.5 leading-relaxed">
              Şəxsi məlumatlarınız və dəqiq ünvanınız ictimaiyyətə göstərilmir.
              Yüklədiyiniz bütün şəkillərdən EXIF və GPS məlumatları avtomatik
              silinir.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="mb-6">
            <h1 className="font-serif text-2xl font-bold text-[var(--text)] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">{subtitle}</p>
          </div>

          {children}

          <p className="mt-6 border-t border-[var(--border)] pt-5 text-center text-sm text-[var(--text-muted)]">
            {footerText}{" "}
            <Link
              href={footerLinkHref}
              className="font-semibold text-[var(--primary)] hover:underline"
            >
              {footerLinkLabel}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
