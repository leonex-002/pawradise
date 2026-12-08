import * as React from "react";
import type { Metadata } from "next";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Daxil ol",
  description:
    "Pawradise hesabınıza daxil olun, elanlarınızı və sahiblənmə müraciətlərinizi idarə edin.",
};

export default function LoginPage() {
  return (
    <AuthCardShell
      title="Xoş gəldiniz"
      subtitle="Hesabınıza daxil olaraq elanlarınızı, sevimlilərinizi və mesajlarınızı izləyin."
      footerText="Hələ hesabınız yoxdur?"
      footerLinkHref="/register"
      footerLinkLabel="Qeydiyyatdan keçin"
    >
      <React.Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-[var(--bg)]" />}>
        <LoginForm />
      </React.Suspense>
    </AuthCardShell>
  );
}
