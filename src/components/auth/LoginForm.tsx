"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { AlertCircle, Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";

const loginSchema = z.object({
  email: z.string().trim().email("Düzgün e-poçt ünvanı daxil edin."),
  password: z.string().min(6, "Şifrə ən azı 6 simvoldan ibarət olmalıdır."),
});

function mapAuthErrorToAz(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "E-poçt ünvanı və ya şifrə yanlışdır.";
  }
  if (lower.includes("email not confirmed")) {
    return "E-poçt ünvanınız hələ təsdiqlənməyib. Zəhmət olmasa poçt qutunuzu yoxlayın.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Çox sayda cəhd edildi. Zəhmət olmasa bir neçə dəqiqə sonra yenidən yoxlayın.";
  }
  return "Daxil olmaq mümkün olmadı. Məlumatlarınızı yoxlayıb yenidən cəhd edin.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const nextPath = getSafeNextPath(searchParams.get("next"), "/dashboard");
  const callbackError = searchParams.get("error");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    callbackError
      ? "Giriş təsdiqi uğursuz oldu. Zəhmət olmasa yenidən daxil olun."
      : null
  );
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Məlumatları yoxlayın.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Giriş xidməti hazırda əlçatan deyil.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (signInError) {
        setError(mapAuthErrorToAz(signInError.message));
        return;
      }

      showToast("Pawradise hesabınıza xoş gəldiniz!", "success");
      router.push(nextPath);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[var(--status-urgent)]/40 bg-[var(--status-urgent)]/10 p-3.5 text-sm text-[var(--status-urgent)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          E-poçt ünvanı
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="adiniz@misal.az"
          className={inputClass}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold text-[var(--text)]"
          >
            Şifrə
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            Şifrəni unutdun?
          </Link>
        </div>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--primary-soft)] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={submitting}
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Daxil olunur..." : "Daxil ol"}</span>
      </Button>
    </form>
  );
}
