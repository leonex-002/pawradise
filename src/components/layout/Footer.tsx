import Link from "next/link";
import { PawradiseLogo } from "@/components/layout/PawradiseLogo";
import { FooterSleeper } from "@/components/scroll/FooterSleeper";
import { az, formatMessage } from "@/lib/i18n";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <div className="mt-16">
      {/* S10: Footer kənarında yatan pişik silueti */}
      <FooterSleeper />
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brend */}
          <div className="space-y-4">
            <Link href="/" className="inline-block rounded-2xl">
              <PawradiseLogo size="md" showTagline />
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              {az.footer.mission}
            </p>
            <p className="rounded-2xl bg-[var(--primary-soft)]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--primary)] font-medium">
              {az.footer.animalWelfareNote}
            </p>
          </div>

          {/* Kəşf et */}
          <div>
            <h3 className="font-heading text-base font-bold text-[var(--text)]">
              {az.footer.exploreTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/animals"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.animals}
                </Link>
              </li>
              <li>
                <Link
                  href="/map"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.map}
                </Link>
              </li>
              <li>
                <Link
                  href="/post-listing"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.postListing}
                </Link>
              </li>
              <li>
                <Link
                  href="/lost-found"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.lostFound}
                </Link>
              </li>
            </ul>
          </div>

          {/* İcma */}
          <div>
            <h3 className="font-heading text-base font-bold text-[var(--text)]">
              {az.footer.communityTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/shelters"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.shelters}
                </Link>
              </li>
              <li>
                <Link
                  href="/stories"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.stories}
                </Link>
              </li>
              <li>
                <Link
                  href="/emergency"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.footer.links.emergency}
                </Link>
              </li>
              <li>
                <Link
                  href="/match"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.footer.links.match}
                </Link>
              </li>
              <li>
                <Link
                  href="/donate"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.footer.links.donate}
                </Link>
              </li>
            </ul>
          </div>

          {/* Qaydalar və hüquq */}
          <div>
            <h3 className="font-heading text-base font-bold text-[var(--text)]">
              {az.footer.legalTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  href="/rules"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.footer.links.rules}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.footer.links.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {az.footer.links.terms}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--border)] pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[var(--text-muted)]">
          <p>{formatMessage(az.footer.copyright, { year })}</p>
          <p className="max-w-xl sm:text-right">{az.footer.legalNotice}</p>
        </div>
      </div>
      </footer>
    </div>
  );
}
