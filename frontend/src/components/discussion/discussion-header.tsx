"use client";

import React from "react";
import { MessageSquare, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DiscussionHeaderProps {
  divisionName: string;
  onRefresh: () => void;
}

export function DiscussionHeader({
  divisionName,
  onRefresh,
}: DiscussionHeaderProps) {
  return (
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
        onClick={onRefresh}
        className="min-h-[44px] sm:min-h-0 sm:h-9 gap-1.5 text-xs font-heading uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-palette-olive shrink-0"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Refresh</span>
      </Button>
    </div>
  );
}
