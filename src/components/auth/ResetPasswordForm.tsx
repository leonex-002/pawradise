"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { AlertCircle, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Yeni şifrə ən azı 8 simvoldan ibarət olmalıdır.")
      .regex(/[A-Za-zƏəÖöÜüÇçŞşĞğİı]/, "Şifrədə ən azı bir hərf olmalıdır.")
      .regex(/[0-9]/, "Şifrədə ən azı bir rəqəm olmalıdır."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Şifrələr uyğun gəlmir.",
    path: ["confirmPassword"],
  });

export function ResetPasswordForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = resetSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Şifrəni yoxlayın.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Xidmət hazırda əlçatan deyil.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (updateError) {
        setError("Şifrəni yeniləmək mümkün olmadı. Linkin vaxtı bitmiş ola bilər.");
        return;
      }

      showToast("Şifrəniz uğurla yeniləndi!", "success");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] focus:border-[var(--primary)]";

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
          htmlFor="reset-password"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          Yeni şifrə
        </label>
        <input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Ən azı 8 simvol (hərf və rəqəm)"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="reset-confirm"
          className="mb-1.5 block text-sm font-semibold text-[var(--text)]"
        >
          Yeni şifrəni təsdiqlə
        </label>
        <input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Təkrar daxil edin"
          className={inputClass}
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Yenilənir..." : "Şifrəni yenilə"}</span>
      </Button>
    </form>
  );
}
