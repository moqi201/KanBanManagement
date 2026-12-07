"use client";

import React from "react";
import { CheckCircle2, Clock, ListTodo } from "lucide-react";
import { Task, TaskStatus } from "@/types/task";
import { getPriorityMeta, getStatusLabel } from "@/lib/task-meta";

function renderStatusIcon(status: TaskStatus) {
  switch (status) {
    case "done":
      return <CheckCircle2 className="h-3 w-3 text-palette-sage" />;
    case "in_progress":
      return <Clock className="h-3 w-3 text-palette-olive" />;
    default:
      return <ListTodo className="h-3 w-3 text-palette-brown" />;
  }
}

export function CalendarTaskItem({ task }: { task: Task }) {
  const statusMeta = getStatusLabel(task.status);
  const priorityMeta = getPriorityMeta(task.priority);

  return (
    <div className="w-full text-left rounded-md border border-border bg-palette-cream/40 p-1.5">
      <p className="text-[11px] font-semibold text-palette-brown line-clamp-2 leading-snug font-sans">
        {task.title}
      </p>
      <div className="mt-1 flex items-center justify-between gap-1">
        <span
          className={`inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-heading uppercase tracking-wider ${statusMeta.badgeClass}`}
        >
          {renderStatusIcon(task.status)}
          <span className="hidden sm:inline">{statusMeta.label}</span>
        </span>
        <span
          className={`h-2 w-2 rounded-full shrink-0 ${priorityMeta.dotClass}`}
          title={`Prioritas: ${priorityMeta.label}`}
        />
      </div>
    </div>
  );
}
