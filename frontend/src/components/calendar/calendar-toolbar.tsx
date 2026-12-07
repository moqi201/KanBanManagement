"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export type CalendarMode = "month" | "week";

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

interface CalendarToolbarProps {
  anchorDate: Date;
  mode: CalendarMode;
  yearOptions: number[];
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onMonthChange: (monthIndex: number) => void;
  onYearChange: (year: number) => void;
  onModeChange: (mode: CalendarMode) => void;
}

export function CalendarToolbar({
  anchorDate,
  mode,
  yearOptions,
  onPrev,
  onNext,
  onToday,
  onMonthChange,
  onYearChange,
  onModeChange,
}: CalendarToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-palette-cream/35 px-4 py-3">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPrev}
          aria-label="Sebelumnya"
          className="h-9 w-9 p-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onToday}
          className="h-9 px-3 text-xs font-heading uppercase tracking-wider"
        >
          Hari ini
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onNext}
          aria-label="Berikutnya"
          className="h-9 w-9 p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <select
          aria-label="Pilih Bulan"
          value={anchorDate.getMonth()}
          onChange={(e) => onMonthChange(Number(e.target.value))}
          className="h-9 rounded-md border border-border bg-card px-2.5 text-xs font-heading font-bold uppercase tracking-wider text-palette-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive cursor-pointer"
        >
          {MONTHS_ID.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>

        <select
          aria-label="Pilih Tahun"
          value={anchorDate.getFullYear()}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="h-9 rounded-md border border-border bg-card px-2.5 text-xs font-heading font-bold uppercase tracking-wider text-palette-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive cursor-pointer"
        >
          {yearOptions.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      </div>

      <div
        role="group"
        aria-label="Mode tampilan kalender"
        className="inline-flex rounded-lg border border-border bg-background p-0.5"
      >
        <button
          type="button"
          onClick={() => onModeChange("week")}
          className={`rounded-md px-3 py-1.5 text-xs font-heading uppercase tracking-wider transition-colors ${
            mode === "week"
              ? "bg-palette-olive text-palette-cream font-semibold"
              : "text-palette-brown hover:bg-palette-cream/50"
          }`}
        >
          Minggu
        </button>
        <button
          type="button"
          onClick={() => onModeChange("month")}
          className={`rounded-md px-3 py-1.5 text-xs font-heading uppercase tracking-wider transition-colors ${
            mode === "month"
              ? "bg-palette-olive text-palette-cream font-semibold"
              : "text-palette-brown hover:bg-palette-cream/50"
          }`}
        >
          Bulan
        </button>
      </div>
    </div>
  );
}
