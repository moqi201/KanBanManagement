"use client";

import React from "react";
import { Reply } from "lucide-react";
import type { DiscussionMessage } from "@/types/discussion";

interface DiscussionMessageItemProps {
  message: DiscussionMessage;
  isMine: boolean;
  isGrouped: boolean;
  formattedTime: string;
  onReply: (message: DiscussionMessage) => void;
}

function renderTextWithMentions(text: string, isMine: boolean) {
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
}

export function DiscussionMessageItem({
  message,
  isMine,
  isGrouped,
  formattedTime,
  onReply,
}: DiscussionMessageItemProps) {
  const isAdmin =
    message.senderRole === "division_admin" || message.senderRole === "admin";
  const replyMatch = message.content.match(
    /^> \[Balas (.*?)\]: (.*?)\n\n([\s\S]*)$/
  );
  const replyAuthor = replyMatch ? replyMatch[1] : null;
  const replySnippet = replyMatch ? replyMatch[2] : null;
  const bodyText = replyMatch ? replyMatch[3] : message.content;

  return (
    <div
      className={`group/msg flex flex-col ${
        isMine ? "items-end" : "items-start"
      } ${isGrouped ? "mt-0.5" : "mt-2"}`}
    >
      {!isGrouped && (
        <div className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground font-sans">
          <span className="font-semibold text-palette-brown">
            {isMine ? "Anda" : message.senderName}
          </span>
          {isAdmin && (
            <span className="rounded bg-palette-sage/25 px-1.5 py-0.5 text-[10px] font-heading font-semibold uppercase tracking-wider text-palette-brown">
              Admin
            </span>
          )}
          <span>• {formattedTime}</span>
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
          {renderTextWithMentions(bodyText, isMine)}
        </div>

        <button
          type="button"
          onClick={() => onReply(message)}
          title="Balas pesan"
          aria-label="Balas pesan"
          className="opacity-70 sm:opacity-0 sm:group-hover/msg:opacity-100 focus:opacity-100 rounded-md p-1.5 text-muted-foreground hover:bg-palette-cream/60 hover:text-palette-brown transition-opacity"
        >
          <Reply className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
