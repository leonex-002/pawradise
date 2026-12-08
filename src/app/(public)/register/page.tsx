import * as React from "react";
import type { Metadata } from "next";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Qeydiyyat",
  description:
    "Pawradise icmasına qoşulun — pulsuz heyvan sahibləndirmə elanları paylaşın və xilasetməyə dəstək olun.",
};

export default function RegisterPage() {
  return (
    <AuthCardShell
      title="Hesab yaradın"
      subtitle="Azərbaycan üzrə heyvanlara yuva tapmaq üçün icmamıza qoşulun."
      footerText="Artıq hesabınız var?"
      footerLinkHref="/login"
      footerLinkLabel="Daxil olun"
    >
      <React.Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-[var(--bg)]" />}>
        <RegisterForm />
      </React.Suspense>
    </AuthCardShell>
  );
}
