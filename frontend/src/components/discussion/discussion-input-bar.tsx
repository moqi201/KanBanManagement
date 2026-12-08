"use client";

import React from "react";
import { Send, X } from "lucide-react";
import type { DiscussionMessage } from "@/types/discussion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DiscussionInputBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  content: string;
  isSending: boolean;
  replyingTo: DiscussionMessage | null;
  mentionOptions: Array<{ id: string; name: string }>;
  onChangeContent: (val: string) => void;
  onCancelReply: () => void;
  onSelectMention: (name: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function DiscussionInputBar({
  inputRef,
  content,
  isSending,
  replyingTo,
  mentionOptions,
  onChangeContent,
  onCancelReply,
  onSelectMention,
  onSubmit,
}: DiscussionInputBarProps) {
  return (
    <>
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
            onClick={onCancelReply}
            aria-label="Batal balas"
            className="rounded-md p-1 text-muted-foreground hover:bg-card hover:text-palette-brown"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {mentionOptions.length > 0 && (
        <div className="border-t border-border bg-card px-3 py-2 flex flex-wrap gap-1.5">
          {mentionOptions.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectMention(p.name)}
              className="rounded-full border border-border bg-palette-cream/50 hover:bg-palette-olive hover:text-palette-cream px-2.5 py-1 text-xs font-medium text-palette-brown transition-colors"
            >
              @{p.name}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 border-t border-border bg-card p-3"
      >
        <Input
          ref={inputRef}
          value={content}
          onChange={(e) => onChangeContent(e.target.value)}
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
    </>
  );
}
