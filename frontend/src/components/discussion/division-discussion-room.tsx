"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, MessageSquare, RefreshCw, Send } from "lucide-react";
import { discussionApi } from "@/services/discussion-api";
import type { DiscussionMessage } from "@/types/discussion";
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
  const [messages, setMessages] = useState<DiscussionMessage[]>([]);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const data = await discussionApi.getMessages(50);
      setMessages(data);
      setErrorMsg(null);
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
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setErrorMsg(null);
    try {
      const created = await discussionApi.sendMessage({ content: trimmed });
      setMessages((prev) => [...prev, created]);
      setContent("");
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
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-sm overflow-hidden h-[calc(100vh-290px)] min-h-[420px]">
      {/* Header Ruang Diskusi */}
      <div className="flex items-center justify-between border-b border-border bg-palette-cream/35 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-palette-olive text-palette-cream">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-palette-brown">
              Ruang Diskusi — {divisionName}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Saluran komunikasi internal khusus anggota aktif divisi
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => loadMessages(false)}
          className="h-8 gap-1.5 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Area Daftar Pesan */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background/50">
        {isLoading ? (
          <p className="text-center text-xs text-muted-foreground py-8">
            Memuat percakapan divisi...
          </p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-6">
            <MessageSquare className="h-8 w-8 text-muted-foreground/60 mb-2" />
            <p className="text-sm font-medium text-palette-brown">
              Belum ada pesan diskusi
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mulai koordinasi dengan mengirimkan pesan pertama untuk tim{" "}
              {divisionName}.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            const isAdmin =
              msg.senderRole === "division_admin" ||
              msg.senderRole === "admin";

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMine ? "items-end" : "items-start"
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
                  <span className="font-semibold text-palette-brown">
                    {isMine ? "Anda" : msg.senderName}
                  </span>
                  {isAdmin && (
                    <span className="rounded bg-palette-olive/15 px-1.5 py-0.2 text-[10px] font-semibold text-palette-olive">
                      Admin Divisi
                    </span>
                  )}
                  <span>• {formatTime(msg.createdAt)}</span>
                </div>

                <div
                  className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words shadow-xs ${
                    isMine
                      ? "rounded-tr-sm bg-palette-olive text-palette-cream"
                      : "rounded-tl-sm border border-border bg-card text-foreground"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Form Input Pesan */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-border bg-card p-3"
      >
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Tulis pesan untuk divisi ${divisionName}...`}
          maxLength={2000}
          disabled={isSending}
          className="flex-1"
        />
        <Button
          type="submit"
          disabled={isSending || !content.trim()}
          className="gap-1.5 font-heading uppercase text-xs tracking-wider shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
          {isSending ? "Mengirim..." : "Kirim"}
        </Button>
      </form>
    </div>
  );
}
