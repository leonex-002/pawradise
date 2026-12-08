"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Ad və soyad ən azı 2 simvoldan ibarət olmalıdır.")
      .max(80, "Ad və soyad çox uzundur."),
    email: z.string().trim().email("Düzgün e-poçt ünvanı daxil edin."),
    password: z
      .string()
      .min(8, "Şifrə ən azı 8 simvoldan ibarət olmalıdır.")
      .regex(/[A-Za-zƏəÖöÜüÇçŞşĞğİı]/, "Şifrədə ən azı bir hərf olmalıdır.")
      .regex(/[0-9]/, "Şifrədə ən azı bir rəqəm olmalıdır."),
    confirmPassword: z.string(),
    acceptedRules: z.boolean().refine((val) => val, {
      message: "Davam etmək üçün qaydaları və məxfilik siyasətini qəbul etməlisiniz.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Şifrələr bir-biri ilə uyğun gəlmir.",
    path: ["confirmPassword"],
  });

function mapRegisterErrorToAz(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "Bu e-poçt ünvanı artıq qeydiyyatdan keçib. Zəhmət olmasa daxil olun.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Çox sayda sorğu göndərildi. Zəhmət olmasa bir neçə dəqiqə sonra yenidən cəhd edin.";
  }
  if (lower.includes("password")) {
    return "Şifrə təhlükəsizlik tələblərinə uyğun deyil (ən azı 8 simvol, hərf və rəqəm).";
  }
  return "Qeydiyyat zamanı xəta baş verdi. Zəhmət olmasa yenidən yoxlayın.";
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const nextPath = getSafeNextPath(searchParams.get("next"), "/dashboard");

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [acceptedRules, setAcceptedRules] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = React.useState<string | null>(
    null
  );
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
      acceptedRules,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Form məlumatlarını yoxlayın.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Qeydiyyat xidməti hazırda əlçatan deyil.");
      return;
    }

    setSubmitting(true);
    try {
      const origin = window.location.origin;
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
          },
          emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });

      if (signUpError) {
        setError(mapRegisterErrorToAz(signUpError.message));
        return;
      }

      if (data.session) {
        showToast("Hesabınız uğurla yaradıldı!", "success");
        router.push(nextPath);
        router.refresh();
        return;
      }

      setConfirmationEmail(parsed.data.email);
      showToast("Təsdiq linki e-poçt ünvanınıza göndərildi.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmationEmail) {
    return (
      <div className="rounded-2xl border border-[var(--status-available)]/35 bg-[var(--primary-soft)]/50 p-6 text-center">
        <CheckCircle2
          className="mx-auto h-11 w-11 text-[var(--primary)]"
          aria-hidden="true"
        />
        <h2 className="mt-3 font-serif text-xl font-bold text-[var(--text)]">
          E-poçt ünvanınızı təsdiqləyin
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          <strong className="text-[var(--text)]">{confirmationEmail}</strong>{" "}
          ünvanına təsdiq linki göndərdik. Linkə kliklədikdən sonra Pawradise
          hesabınız avtomatik aktivləşəcək.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-white dark:text-[#121A16]"
          >
            Giriş səhifəsinə qayıt
          </Link>
        </div>
      </div>
    );
  }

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
          htmlFor="register-name"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          Ad və soyad
        </label>
        <input
          id="register-name"
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Məs: Aysel Məmmədova"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="register-email"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          E-poçt ünvanı
        </label>
        <input
          id="register-email"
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
        <label
          htmlFor="register-password"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          Şifrə
        </label>
        <div className="relative">
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ən azı 8 simvol (hərf və rəqəm)"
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

      <div>
        <label
          htmlFor="register-confirm"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          Şifrəni təsdiqlə
        </label>
        <input
          id="register-confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Şifrəni təkrar daxil edin"
          className={inputClass}
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-muted)] cursor-pointer">
        <input
          type="checkbox"
          checked={acceptedRules}
          onChange={(e) => setAcceptedRules(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-[var(--primary)]"
        />
        <span>
          <Link
            href="/rules"
            className="font-semibold text-[var(--primary)] hover:underline"
          >
            İcma qaydaları
          </Link>
          ,{" "}
          <Link
            href="/privacy"
            className="font-semibold text-[var(--primary)] hover:underline"
          >
            Məxfilik siyasəti
          </Link>{" "}
          və{" "}
          <Link
            href="/terms"
            className="font-semibold text-[var(--primary)] hover:underline"
          >
            İstifadə şərtləri
          </Link>{" "}
          ilə razıyam (pulsuz sahibləndirmə prinsipi).
        </span>
      </label>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={submitting}
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Hesab yaradılır..." : "Qeydiyyatdan keç"}</span>
      </Button>
    </form>
  );
}
