"use client";

import React from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { TaskStatus } from "@/types/task";

interface TaskCardActionsProps {
  taskId: string;
  status: TaskStatus;
  onMoveStatus: (taskId: string, nextStatus: TaskStatus) => void;
}

/**
 * Quick inline status-transition buttons rendered at the bottom of a Kanban card.
 */
export function TaskCardActions({
  taskId,
  status,
  onMoveStatus,
}: TaskCardActionsProps) {
  if (status === "done") return null;

  return (
    <div className="flex items-center justify-between pt-1 gap-1 text-[11px]">
      {status === "todo" && (
        <button
          type="button"
          draggable={false}
          onClick={(e) => {
            e.stopPropagation();
            onMoveStatus(taskId, "in_progress");
          }}
          className="ml-auto inline-flex items-center gap-1 rounded bg-palette-olive/10 px-2 py-1 font-semibold text-palette-olive hover:bg-palette-olive/20 transition-colors"
        >
          <span>Mulai</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      )}

      {status === "in_progress" && (
        <>
          <button
            type="button"
            draggable={false}
            onClick={(e) => {
              e.stopPropagation();
              onMoveStatus(taskId, "todo");
            }}
            className="inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-muted-foreground hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>To Do</span>
          </button>
          <button
            type="button"
            draggable={false}
            onClick={(e) => {
              e.stopPropagation();
              onMoveStatus(taskId, "done");
            }}
            className="inline-flex items-center gap-1 rounded bg-palette-sage/20 px-2 py-1 font-semibold text-palette-brown hover:bg-palette-sage/30 transition-colors"
          >
            <span>Selesai</span>
            <Check className="h-3 w-3" />
          </button>
        </>
      )}
    </div>
  );
}
