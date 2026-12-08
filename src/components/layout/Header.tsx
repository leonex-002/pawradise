"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, PlusCircle, X } from "lucide-react";
import { PawradiseLogo } from "@/components/layout/PawradiseLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { RealtimeNotificationBell } from "@/components/layout/RealtimeNotificationBell";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { az } from "@/lib/i18n";
import { cn } from "@/lib/cn";

interface NavLinkItem {
  href: string;
  label: string;
  highlight?: boolean;
}

const primaryNavLinks: NavLinkItem[] = [
  { href: "/", label: az.nav.home },
  { href: "/animals", label: az.nav.animals },
  { href: "/map", label: az.nav.map },
  { href: "/post-listing", label: az.nav.postListing, highlight: true },
  { href: "/shelters", label: az.nav.shelters },
  { href: "/lost-found", label: az.nav.lostFound },
  { href: "/stories", label: az.nav.stories },
  { href: "/about", label: az.nav.about },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [authUser, setAuthUser] = React.useState<{
    id: string;
    email: string;
    name: string;
  } | null>(null);
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;
    const syncUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!mounted) return;
      if (user) {
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name.trim()
            : "";
        setAuthUser({
          id: user.id,
          email: user.email ?? "",
          name: metaName || (user.email?.split("@")[0] ?? "Hesabım"),
        });
      } else {
        setAuthUser(null);
      }
    };

    void syncUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const user = session?.user;
      if (user) {
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name.trim()
            : "";
        setAuthUser({
          id: user.id,
          email: user.email ?? "",
          name: metaName || (user.email?.split("@")[0] ?? "Hesabım"),
        });
      } else {
        setAuthUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setDrawerOpen(false);
    router.push("/");
    router.refresh();
  };

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!drawerOpen) return;

    const drawerEl = drawerRef.current;
    const focusableSelectors =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = drawerEl?.querySelectorAll<HTMLElement>(focusableSelectors);
    const firstEl = focusables?.[0];
    const lastEl = focusables?.[focusables.length - 1];

    firstEl?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && firstEl && lastEl) {
        if (event.shiftKey && document.activeElement === firstEl) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-[background-color,border-color,box-shadow] duration-200",
          scrolled
            ? "bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--border)] shadow-xs"
            : "bg-[var(--bg)]/85 backdrop-blur-sm border-b border-transparent"
        )}
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="shrink-0 rounded-2xl focus-visible:outline-offset-4"
            aria-label={`${az.brand.name} — ${az.nav.home}`}
          >
            <PawradiseLogo size="sm" />
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Əsas naviqasiya"
            className="hidden xl:flex items-center gap-0.5 min-w-0"
          >
            {primaryNavLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[40px] items-center gap-1 rounded-full px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors",
                    item.highlight
                      ? "bg-[var(--accent-soft)] text-[#9A4E10] dark:text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#222222] font-semibold"
                      : isActive
                        ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                        : "text-[var(--text)] hover:bg-[var(--primary-soft)]/60 hover:text-[var(--primary)]"
                  )}
                >
                  {item.highlight && (
                    <PlusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden md:flex items-center gap-1.5">
              {authUser ? (
                <>
                  <RealtimeNotificationBell userId={authUser.id} />
                  <Link
                    href="/dashboard"
                    className={cn(
                      "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap",
                      pathname.startsWith("/dashboard")
                        ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                        : "bg-[var(--primary-soft)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-[#121A16]"
                    )}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="max-w-[110px] truncate">{authUser.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    aria-label="Hesabdan çıx"
                    title="Hesabdan çıx"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--status-urgent)]/50 hover:text-[var(--status-urgent)] transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="inline-flex min-h-[40px] items-center rounded-full px-3 py-1.5 text-[13px] font-semibold text-[var(--text)] hover:bg-[var(--primary-soft)]/70 hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                  >
                    {az.nav.login}
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-h-[40px] items-center rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-[13px] font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors whitespace-nowrap shadow-xs"
                  >
                    {az.nav.register}
                  </Link>
                </>
              )}
            </div>

            <ThemeToggle />

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={az.nav.openMenu}
              className="inline-flex xl:hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Drawer rendered outside header to avoid backdrop-filter containing block */}
      {drawerOpen && (
        <div
          id="mobile-navigation-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobil naviqasiya menyusu"
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-[var(--bg)] p-5 xl:hidden overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
            <Link
              href="/"
              onClick={() => setDrawerOpen(false)}
              className="rounded-2xl"
            >
              <PawradiseLogo size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label={az.nav.closeMenu}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobil menyu" className="mt-5 flex flex-col gap-1.5">
            {primaryNavLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-[48px] items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition-colors",
                    item.highlight
                      ? "bg-[var(--accent)] text-[#222222]"
                      : isActive
                        ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                        : "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]/70"
                  )}
                >
                  <span>{item.label}</span>
                  {item.highlight && (
                    <PlusCircle className="h-5 w-5" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border)]">
            {authUser ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-sm font-semibold text-white dark:text-[#121A16]"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>Hesabım</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[var(--status-urgent)]/60 text-sm font-semibold text-[var(--status-urgent)] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Çıxış</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[48px] items-center justify-center rounded-full border-2 border-[var(--primary)] text-sm font-semibold text-[var(--primary)]"
                >
                  {az.nav.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[48px] items-center justify-center rounded-full bg-[var(--primary)] text-sm font-semibold text-white dark:text-[#121A16]"
                >
                  {az.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
