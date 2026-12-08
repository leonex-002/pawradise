"use client";

import * as React from "react";
import {
  Ban,
  Check,
  CheckCheck,
  Flag,
  MessageSquare,
  Send,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

export interface ConversationSummary {
  id: string;
  animalId: string | null;
  animalName: string;
  otherPartyLabel: string;
  blockedBy: string | null;
  updatedAt: string;
}

interface ChatMessageItem {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

interface RealtimeChatPanelProps {
  currentUserId: string;
  conversations: ConversationSummary[];
}

export function RealtimeChatPanel({
  currentUserId,
  conversations: initialConversations,
}: RealtimeChatPanelProps) {
  const { showToast } = useToast();
  const [conversations, setConversations] = React.useState(initialConversations);
  const [activeId, setActiveId] = React.useState<string | null>(
    initialConversations[0]?.id ?? null
  );
  const [messages, setMessages] = React.useState<ChatMessageItem[]>([]);
  const [loadingMessages, setLoadingMessages] = React.useState(false);
  const [draftBody, setDraftBody] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  React.useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setLoadingMessages(true);
    fetch(`/api/conversations/${activeId}/messages`)
      .then((res) => (res.ok ? res.json() : { messages: [] }))
      .then((data: { messages?: ChatMessageItem[] }) => {
        if (!cancelled && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    // Supabase Realtime abunəliyi
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return () => { cancelled = true; };

    const channel = supabase
      .channel(`chat-${activeId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeId}`,
        },
        (payload) => {
          const incoming = payload.new as ChatMessageItem;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeId}`,
        },
        (payload) => {
          const updated = payload.new as ChatMessageItem;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m))
          );
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [activeId]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeId || !draftBody.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch(`/api/conversations/${activeId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draftBody.trim() }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: ChatMessageItem;
      };
      if (!res.ok || !data.message) {
        showToast(data.error ?? "Mesaj göndərilə bilmədi.", "error");
        return;
      }
      setMessages((prev) =>
        prev.some((m) => m.id === data.message!.id)
          ? prev
          : [...prev, data.message!]
      );
      setDraftBody("");
    } finally {
      setSending(false);
    }
  };

  const handleToggleBlock = async () => {
    if (!activeConversation) return;
    const shouldBlock = !activeConversation.blockedBy;
    const res = await fetch(`/api/conversations/${activeConversation.id}/block`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ block: shouldBlock }),
    });
    if (res.ok) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? { ...c, blockedBy: shouldBlock ? currentUserId : null }
            : c
        )
      );
      showToast(
        shouldBlock ? "Söhbət bloklandı." : "Söhbət bloku qaldırıldı.",
        "info"
      );
    }
  };

  const handleReportConversation = async () => {
    if (!activeConversation) return;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "message",
        targetId: activeConversation.id,
        reason: "spam_or_abuse",
        comment: "Söhbətdən şikayət göndərildi.",
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast("Şikayətiniz qeydə alındı. Təşəkkür edirik.", "info");
    } else {
      showToast(data.error ?? "Şikayət göndərilə bilmədi.", "error");
    }
  };

  if (conversations.length === 0) {
    return (
      <EmptyState
        title="Hələ aktiv söhbətiniz yoxdur"
        description="Sahiblənmə müraciəti qəbul edildikdə elan sahibi və müraciətçi arasında real-time söhbət otağı avtomatik açılır."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] lg:grid-cols-12 min-h-[460px]">
      {/* Söhbət siyahısı */}
      <aside className="border-b border-[var(--border)] lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="border-b border-[var(--border)] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Söhbətlər ({conversations.length})
        </div>
        <ul className="divide-y divide-[var(--border)]">
          {conversations.map((conv) => {
            const isSelected = conv.id === activeId;
            return (
              <li key={conv.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(conv.id)}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[var(--primary-soft)]/70"
                      : "hover:bg-[var(--bg)]"
                  )}
                >
                  <MessageSquare
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--text)]">
                      {conv.animalName}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {conv.otherPartyLabel}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Mesaj sahəsi */}
      <div className="flex flex-col lg:col-span-8">
        {activeConversation && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
              <div>
                <p className="text-sm font-bold text-[var(--text)]">
                  {activeConversation.animalName}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {activeConversation.otherPartyLabel} • Real-time söhbət
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleBlock}
                >
                  <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {activeConversation.blockedBy ? "Bloku aç" : "Blokla"}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleReportConversation}
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Şikayət</span>
                </Button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg)]/50 p-4 max-h-[340px]">
              {loadingMessages ? (
                <p className="text-center text-xs text-[var(--text-muted)]">
                  Mesajlar yüklənir...
                </p>
              ) : messages.length === 0 ? (
                <p className="text-center text-xs text-[var(--text-muted)] py-8">
                  Söhbətə başlamaq üçün ilk mesajınızı yazın. Görüş vaxtını və
                  şərtləri təhlükəsiz şəkildə razılaşdırın.
                </p>
              ) : (
                messages.map((msg) => {
                  const mine = msg.sender_id === currentUserId;
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col",
                        mine ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          mine
                            ? "bg-[var(--primary)] text-white dark:text-[#121A16]"
                            : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {msg.body}
                        </p>
                      </div>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                        <span>{msg.created_at.slice(11, 16)}</span>
                        {mine &&
                          (msg.read_at ? (
                            <CheckCheck
                              className="h-3.5 w-3.5 text-[var(--primary)]"
                              aria-label="Oxundu"
                            />
                          ) : (
                            <Check
                              className="h-3.5 w-3.5"
                              aria-label="Göndərildi"
                            />
                          ))}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>

            {activeConversation.blockedBy ? (
              <div className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--status-urgent)]/10 px-4 py-3 text-xs text-[var(--status-urgent)]">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Bu söhbət hazırda bloklanıb — yeni mesaj göndərilə bilməz.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-[var(--border)] p-3"
              >
                <input
                  type="text"
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder="Mesajınızı yazın..."
                  maxLength={2000}
                  className="min-h-[44px] flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--primary)]"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={sending || !draftBody.trim()}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Göndər</span>
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
