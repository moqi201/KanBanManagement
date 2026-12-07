"use client";

import React from "react";
import { UserPlus } from "lucide-react";
import { Division } from "@/services/division-api";
import { Button } from "@/components/ui/button";

interface DivisionCardProps {
  division: Division;
  onSelectCard: (division: Division) => void;
  onToggleStatus: (division: Division) => void;
  onAddAdmin: (division: Division) => void;
}

export function DivisionCard({
  division,
  onSelectCard,
  onToggleStatus,
  onAddAdmin,
}: DivisionCardProps) {
  return (
    <div
      onClick={() => onSelectCard(division)}
      className="cursor-pointer rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col justify-between gap-4 transition-colors hover:border-palette-olive/50"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-lg font-bold text-palette-brown">
            {division.name}
          </h3>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              division.isActive
                ? "bg-palette-sage/25 text-palette-brown"
                : "bg-destructive/15 text-destructive"
            }`}
          >
            {division.isActive ? "Aktif" : "Nonaktif"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground font-mono mt-1">
          slug: {division.slug}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStatus(division);
          }}
        >
          {division.isActive ? "Nonaktifkan" : "Aktifkan"}
        </Button>

        <Button
          type="button"
          size="sm"
          disabled={!division.isActive}
          onClick={(e) => {
            e.stopPropagation();
            onAddAdmin(division);
          }}
          className="gap-1.5"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Tambah Admin
        </Button>
      </div>
    </div>
  );
}
