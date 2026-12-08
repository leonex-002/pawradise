import * as React from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[var(--text-muted)]">
          Yüklənir...
        </div>
      }
    >
      <AdminLoginForm />
    </React.Suspense>
  );
}
