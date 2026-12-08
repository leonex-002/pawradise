"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { AlertCircle, Lock, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const adminLoginSchema = z.object({
  email: z.string().trim().email("Düzgün e-poçt ünvanı daxil edin."),
  password: z.string().min(6, "Şifrə ən azı 6 simvoldan ibarət olmalıdır."),
});

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forbidden = searchParams.get("error") === "forbidden";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(
    forbidden
      ? "Bu hesabın idarəetmə panelinə giriş səlahiyyəti yoxdur."
      : null
  );
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Məlumatları yoxlayın.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Giriş xidməti əlçatan deyil.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });

      if (signInError || !data.user) {
        setError("E-poçt ünvanı və ya şifrə yanlışdır.");
        return;
      }

      // Yalnız 'admin' rolu olan hesaba icazə ver
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (!roleRow) {
        await supabase.auth.signOut();
        setError("Bu hesabın idarəetmə panelinə giriş səlahiyyəti yoxdur.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center justify-center px-4 py-12">
      <div className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white dark:text-[#121A16]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-[var(--text)]">
              İdarəetmə Girişi
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Yalnız səlahiyyətli admin hesabı üçün
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-[var(--status-urgent)]/40 bg-[var(--status-urgent)]/10 p-3.5 text-sm text-[var(--status-urgent)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-sm font-semibold"
            >
              Admin e-poçtu
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pawradise.az"
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-semibold"
            >
              Şifrə
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--primary)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? "Yoxlanılır..." : "Panelə daxil ol"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
