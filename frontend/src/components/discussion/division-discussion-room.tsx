"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, MessageSquare } from "lucide-react";
import { discussionApi } from "@/services/discussion-api";
import { memberApi } from "@/services/member-api";
import type { DiscussionMessage } from "@/types/discussion";
import { markDiscussionAsRead } from "@/hooks/use-discussion-notifications";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { DiscussionHeader } from "@/components/discussion/discussion-header";
import { DiscussionMessageItem } from "@/components/discussion/discussion-message-item";
import { DiscussionInputBar } from "@/components/discussion/discussion-input-bar";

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
  const [divisionMembers, setDivisionMembers] = useState<
    { id: string; name: string }[]
  >([]);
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

  useEffect(() => {
    let isMounted = true;
    async function loadMembers() {
      try {
        const members = await memberApi.getMembers();
        if (!isMounted) return;
        const activeMembers = members
          .filter((m) => m.id !== currentUserId && m.status === "active")
          .map((m) => ({ id: m.id, name: m.name }));
        setDivisionMembers(activeMembers);
      } catch {
        // Fallback otomatis ke peserta dari riwayat pesan jika gagal memuat anggota
      }
    }
    loadMembers();
    return () => {
      isMounted = false;
    };
  }, [currentUserId]);

  const participants = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();

    for (const member of divisionMembers) {
      if (member.id !== currentUserId && !map.has(member.id)) {
        map.set(member.id, { id: member.id, name: member.name });
      }
    }

    for (const m of messages) {
      if (m.senderId !== currentUserId && !map.has(m.senderId)) {
        map.set(m.senderId, { id: m.senderId, name: m.senderName });
      }
    }

    return Array.from(map.values());
  }, [divisionMembers, messages, currentUserId]);

  const filteredMentions = useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return participants.filter((p) => p.name.toLowerCase().includes(q));
  }, [mentionQuery, participants]);

  const loadMessages = useCallback(
    async (silent = false) => {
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
    },
    [user?.id, user?.division_id]
  );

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
    shouldAutoScrollRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 120;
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
      setErrorMsg(err instanceof Error ? err.message : "Gagal mengirim pesan.");
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-sm overflow-hidden h-[calc(100dvh-230px)] min-h-[420px]">
      <DiscussionHeader
        divisionName={divisionName}
        onRefresh={() => loadMessages(false)}
      />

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
            const prevMsg = idx > 0 ? messages[idx - 1] : null;
            const timeDiffMs = prevMsg
              ? new Date(msg.createdAt).getTime() -
                new Date(prevMsg.createdAt).getTime()
              : Infinity;
            const isGrouped =
              prevMsg?.senderId === msg.senderId &&
              timeDiffMs >= 0 &&
              timeDiffMs < 5 * 60 * 1000;

            return (
              <DiscussionMessageItem
                key={msg.id}
                message={msg}
                isMine={msg.senderId === currentUserId}
                isGrouped={isGrouped}
                formattedTime={formatTime(msg.createdAt)}
                onReply={(target) => {
                  setReplyingTo(target);
                  inputRef.current?.focus();
                }}
              />
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <DiscussionInputBar
        inputRef={inputRef}
        content={content}
        isSending={isSending}
        replyingTo={replyingTo}
        mentionOptions={filteredMentions}
        onChangeContent={(val) => {
          setContent(val);
          const match = val.match(/@([^\s@]*)$/);
          setMentionQuery(match ? match[1] : null);
        }}
        onCancelReply={() => setReplyingTo(null)}
        onSelectMention={(name) => {
          setContent((prev) => prev.replace(/@[^\s@]*$/, `@${name} `));
          setMentionQuery(null);
          inputRef.current?.focus();
        }}
        onSubmit={handleSend}
      />
    </div>
  );
}