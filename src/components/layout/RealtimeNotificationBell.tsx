"use client";

import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface RealtimeNotificationBellProps {
  userId: string;
}

export function RealtimeNotificationBell({
  userId,
}: RealtimeNotificationBellProps) {
  const { showToast } = useToast();
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;

    const loadUnread = async () => {
      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .is("read_at", null);
      if (active) {
        setUnreadCount(count ?? 0);
      }
    };

    void loadUnread();

    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const row = payload.new as { title?: string };
          setUnreadCount((prev) => prev + 1);
          if (row.title) {
            showToast(row.title, "info");
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [userId, showToast]);

  return (
    <Link
      href="/dashboard"
      aria-label={
        unreadCount > 0
          ? `Bildirişlər (${unreadCount} oxunmamış)`
          : "Bildirişlər"
      }
      title="Bildirişlər"
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 inline-flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--status-urgent)] px-1 text-[10px] font-bold text-white">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
