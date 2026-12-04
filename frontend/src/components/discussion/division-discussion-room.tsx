"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, MessageSquare, RefreshCw, Reply, Send, X } from "lucide-react";
import { discussionApi } from "@/services/discussion-api";
import type { DiscussionMessage } from "@/types/discussion";
import { markDiscussionAsRead } from "@/hooks/use-discussion-notifications";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DivisionDiscussionRoomProps {
  currentUserId: string;
  divisionName: string;
}

export function DivisionDiscussionRoom({
  currentUserId,
  divisionName,
}: DivisionDiscussionRoomProps) {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<DiscussionMessage[]>([]);
  const [content, setContent] = useState("");
  const [replyingTo, setReplyingTo] = useState<DiscussionMessage | null>(null);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const participants = React.useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const m of messages) {
      if (m.senderId !== currentUserId && !map.has(m.senderId)) {
        map.set(m.senderId, { id: m.senderId, name: m.senderName });
      }
    }
    return Array.from(map.values());
  }, [messages, currentUserId]);

  const filteredMentions = React.useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return participants.filter((p) => p.name.toLowerCase().includes(q));
  }, [mentionQuery, participants]);

  const loadMessages = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const data = await discussionApi.getMessages(50);
      setMessages(data);
      setErrorMsg(null);
      markDiscussionAsRead(user?.id, user?.division_id);
    } catch (err) {
      if (!silent) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat ruang diskusi."
        );
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages(false);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadMessages(true);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom < 120;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || isSending) return;

    shouldAutoScrollRef.current = true;
    setIsSending(true);
    setErrorMsg(null);

    const payloadContent = replyingTo
      ? `> [Balas ${replyingTo.senderName}]: ${replyingTo.content
          .replace(/^> \[Balas .*?\]: .*?\n\n/, "")
          .replace(/\n+/g, " ")
          .slice(0, 80)}\n\n${trimmed}`
      : trimmed;

    try {
      const created = await discussionApi.sendMessage({ content: payloadContent });
      setMessages((prev) => [...prev, created]);
      setContent("");
      setReplyingTo(null);
      setMentionQuery(null);
      markDiscussionAsRead(user?.id, user?.division_id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim pesan."
      );
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-sm overflow-hidden h-[calc(100dvh-230px)] min-h-[420px]">
      {/* Header Ruang Diskusi */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-palette-cream/40 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-palette-olive text-palette-cream">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-palette-brown truncate">
              Ruang Diskusi — {divisionName}
            </h3>
            <p className="text-[11px] text-muted-foreground font-sans truncate">
              Saluran koordinasi internal anggota aktif divisi
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => loadMessages(false)}
          className="min-h-[44px] sm:min-h-0 sm:h-9 gap-1.5 text-xs font-heading uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-palette-olive shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive font-sans"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="break-words">{errorMsg}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadMessages(false)}
            className="h-7 px-2.5 text-[11px] font-heading uppercase tracking-wider shrink-0"
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Area Daftar Pesan */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        aria-live="polite"
        className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-background/60"
      >
        {isLoading ? (
          <div className="flex flex-col gap-3 py-4">
            <div className="h-12 w-2/3 rounded-2xl bg-palette-cream/50 animate-pulse" />
            <div className="h-12 w-1/2 self-end rounded-2xl bg-palette-olive/15 animate-pulse" />
            <div className="h-12 w-3/5 rounded-2xl bg-palette-cream/50 animate-pulse" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-6">
            <MessageSquare className="h-8 w-8 text-muted-foreground/60 mb-2" />
            <p className="font-heading text-sm font-bold uppercase tracking-wider text-palette-brown">
              Belum ada diskusi di divisi ini
            </p>
            <p className="text-xs text-muted-foreground mt-1 font-sans max-w-xs">
              Mulai percakapan pertama dengan tim {divisionName}.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMine = msg.senderId === currentUserId;
            const isAdmin =
              msg.senderRole === "division_admin" ||
              msg.senderRole === "admin";

            const prevMsg = idx > 0 ? messages[idx - 1] : null;
            const isSameSender = prevMsg?.senderId === msg.senderId;
            const timeDiffMs = prevMsg
              ? new Date(msg.createdAt).getTime() -
                new Date(prevMsg.createdAt).getTime()
              : Infinity;
            const isGrouped = isSameSender && timeDiffMs >= 0 && timeDiffMs < 5 * 60 * 1000;

            const replyMatch = msg.content.match(/^> \[Balas (.*?)\]: (.*?)\n\n([\s\S]*)$/);
            const replyAuthor = replyMatch ? replyMatch[1] : null;
            const replySnippet = replyMatch ? replyMatch[2] : null;
            const bodyText = replyMatch ? replyMatch[3] : msg.content;

            const renderTextWithMentions = (text: string) => {
              const parts = text.split(/(@[A-Za-z0-9_.\- ]+?)(?=\s|$|[.,!?])/g);
              return parts.map((part, i) =>
                part.startsWith("@") ? (
                  <span
                    key={i}
                    className={`font-semibold underline underline-offset-2 ${
                      isMine ? "text-palette-cream" : "text-palette-olive"
                    }`}
                  >
                    {part}
                  </span>
                ) : (
                  <React.Fragment key={i}>{part}</React.Fragment>
                )
              );
            };

            return (
              <div
                key={msg.id}
                className={`group/msg flex flex-col ${
                  isMine ? "items-end" : "items-start"
                } ${isGrouped ? "mt-0.5" : "mt-2"}`}
              >
                {!isGrouped && (
                  <div className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground font-sans">
                    <span className="font-semibold text-palette-brown">
                      {isMine ? "Anda" : msg.senderName}
                    </span>
                    {isAdmin && (
                      <span className="rounded bg-palette-sage/25 px-1.5 py-0.5 text-[10px] font-heading font-semibold uppercase tracking-wider text-palette-brown">
                        Admin
                      </span>
                    )}
                    <span>• {formatTime(msg.createdAt)}</span>
                  </div>
                )}

                <div
                  className={`flex items-end gap-1.5 max-w-[88%] sm:max-w-[75%] ${
                    isMine ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm font-sans whitespace-pre-wrap break-words shadow-xs ${
                      isMine
                        ? "rounded-tr-sm bg-palette-olive text-palette-cream"
                        : "rounded-tl-sm border border-border bg-palette-cream/60 text-palette-brown"
                    }`}
                  >
                    {replyAuthor && (
                      <div
                        className={`mb-1.5 rounded-md border-l-2 px-2 py-1 text-[11px] ${
                          isMine
                            ? "border-palette-cream/70 bg-black/15 text-palette-cream/90"
                            : "border-palette-olive bg-card/80 text-muted-foreground"
                        }`}
                      >
                        <span className="font-semibold block">{replyAuthor}</span>
                        <span className="line-clamp-1">{replySnippet}</span>
                      </div>
                    )}
                    {renderTextWithMentions(bodyText)}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(msg);
                      inputRef.current?.focus();
                    }}
                    title="Balas pesan"
                    aria-label="Balas pesan"
                    className="opacity-70 sm:opacity-0 sm:group-hover/msg:opacity-100 focus:opacity-100 rounded-md p-1.5 text-muted-foreground hover:bg-palette-cream/60 hover:text-palette-brown transition-opacity"
                  >
                    <Reply className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Preview Balas Pesan */}
      {replyingTo && (
        <div className="flex items-center justify-between gap-2 border-t border-border bg-palette-cream/40 px-4 py-2 text-xs">
          <div className="min-w-0 border-l-2 border-palette-olive pl-2.5">
            <p className="font-semibold text-palette-brown">
              Membalas {replyingTo.senderName}
            </p>
            <p className="truncate text-muted-foreground">
              {replyingTo.content.replace(/^> \[Balas .*?\]: .*?\n\n/, "")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            aria-label="Batal balas"
            className="rounded-md p-1 text-muted-foreground hover:bg-card hover:text-palette-brown"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Autocomplete @mention */}
      {mentionQuery !== null && filteredMentions.length > 0 && (
        <div className="border-t border-border bg-card px-3 py-2 flex flex-wrap gap-1.5">
          {filteredMentions.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                const updated = content.replace(/@[^\s@]*$/, `@${p.name} `);
                setContent(updated);
                setMentionQuery(null);
                inputRef.current?.focus();
              }}
              className="rounded-full border border-border bg-palette-cream/50 hover:bg-palette-olive hover:text-palette-cream px-2.5 py-1 text-xs font-medium text-palette-brown transition-colors"
            >
              @{p.name}
            </button>
          ))}
        </div>
      )}

      {/* Form Input Pesan */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-border bg-card p-3"
      >
        <Input
          ref={inputRef}
          value={content}
          onChange={(e) => {
            const val = e.target.value;
            setContent(val);
            const match = val.match(/@([^\s@]*)$/);
            setMentionQuery(match ? match[1] : null);
          }}
          placeholder="Tulis pesan untuk tim... (ketik @ untuk tag)"
          maxLength={2000}
          disabled={isSending}
          aria-label="Tulis pesan diskusi"
          className="flex-1 min-h-[44px] sm:min-h-0 font-sans focus-visible:ring-2 focus-visible:ring-palette-olive"
        />
        <Button
          type="submit"
          disabled={isSending || !content.trim()}
          className="min-h-[44px] sm:min-h-0 sm:h-10 gap-1.5 font-heading uppercase text-xs tracking-wider shrink-0 focus-visible:ring-2 focus-visible:ring-palette-olive"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{isSending ? "Mengirim..." : "Kirim"}</span>
        </Button>
      </form>
    </div>
  );
}
