"use client";

import React from "react";
import { TaskStatus } from "@/types/task";
import { Label } from "@/components/ui/label";

interface TaskStatusSwitcherProps {
  value: TaskStatus;
  isChecklistIncomplete: boolean;
  onChange: (status: TaskStatus) => void;
}

const STATUS_OPTIONS: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

/**
 * 3-column workflow status selector with lock enforcement on Done
 * until every collaborator checklist item is complete.
 */
export function TaskStatusSwitcher({
  value,
  isChecklistIncomplete,
  onChange,
}: TaskStatusSwitcherProps) {
  return (
    <div className="space-y-1.5">
      <Label required>Status Alur Kerja</Label>
      <div className="grid grid-cols-3 gap-2">
        {STATUS_OPTIONS.map((item) => {
          const isDoneBlocked = item.value === "done" && isChecklistIncomplete;
          return (
            <button
              key={item.value}
              type="button"
              disabled={isDoneBlocked}
              onClick={() => onChange(item.value)}
              title={
                isDoneBlocked
                  ? "Selesaikan seluruh checklist kolaborator terlebih dahulu"
                  : undefined
              }
              className={`rounded-lg border py-2 text-xs font-semibold uppercase tracking-wider font-heading transition-all ${
                value === item.value
                  ? "border-palette-olive bg-palette-olive text-palette-cream shadow-sm"
                  : isDoneBlocked
                  ? "border-border bg-muted/40 text-muted-foreground/50 cursor-not-allowed"
                  : "border-border bg-card text-muted-foreground hover:bg-palette-cream/40"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {isChecklistIncomplete && (
        <p className="text-[11px] text-palette-brown/80 font-sans">
          Status <strong>Done</strong> terkunci hingga seluruh checklist kolaborator selesai (100%).
        </p>
      )}
    </div>
  );
}
