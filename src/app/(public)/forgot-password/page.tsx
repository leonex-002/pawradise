import type { Metadata } from "next";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Şifrəni bərpa et",
  description: "Pawradise hesabınızın şifrəsini e-poçt vasitəsilə təhlükəsiz şəkildə yeniləyin.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCardShell
      title="Şifrəni unutmusunuz?"
      subtitle="E-poçt ünvanınızı yazın — sizə yeni şifrə təyin etmək üçün təhlükəsiz link göndərək."
      footerText="Şifrənizi xatırladınız?"
      footerLinkHref="/login"
      footerLinkLabel="Girişə qayıdın"
    >
      <ForgotPasswordForm />
    </AuthCardShell>
  );
}
