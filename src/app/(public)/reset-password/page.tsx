import type { Metadata } from "next";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Yeni şifrə təyin et",
  description: "Pawradise hesabınız üçün yeni təhlükəsiz şifrə seçin.",
};

export default function ResetPasswordPage() {
  return (
    <AuthCardShell
      title="Yeni şifrə təyin edin"
      subtitle="Hesabınızın təhlükəsizliyi üçün ən azı 8 simvol, hərf və rəqəm istifadə edin."
      footerText="Giriş səhifəsinə qayıtmaq istəyirsiniz?"
      footerLinkHref="/login"
      footerLinkLabel="Daxil olun"
    >
      <ResetPasswordForm />
    </AuthCardShell>
  );
}
