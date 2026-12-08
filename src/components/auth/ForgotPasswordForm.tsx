"use client";

import * as React from "react";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const emailSchema = z.object({
  email: z.string().trim().email("Düzgün e-poçt ünvanı daxil edin."),
});

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = emailSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "E-poçt ünvanını yoxlayın.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Xidmət hazırda əlçatan deyil.");
      return;
    }

    setSubmitting(true);
    try {
      const origin = window.location.origin;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        }
      );

      if (resetError) {
        setError("Sıfırlama linki göndərilə bilmədi. Bir az sonra yenidən yoxlayın.");
        return;
      }

      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-[var(--status-available)]/35 bg-[var(--primary-soft)]/50 p-6 text-center">
        <CheckCircle2
          className="mx-auto h-10 w-10 text-[var(--primary)]"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">
          Əgər bu e-poçt ünvanı Pawradise sistemində qeydiyyatdadırsa, şifrəni
          yeniləmək üçün təhlükəsiz link poçt qutunuza göndərildi.
        </p>
      </div>
    );
  }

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
          htmlFor="forgot-email"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          Qeydiyyatlı e-poçt ünvanı
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="adiniz@misal.az"
          className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] focus:border-[var(--primary)]"
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        <Mail className="h-4 w-4" aria-hidden="true" />
        <span>
          {submitting ? "Göndərilir..." : "Sıfırlama linki göndər"}
        </span>
      </Button>
    </form>
  );
}
