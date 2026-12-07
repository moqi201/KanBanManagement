import React, { useState } from "react";
import { Calendar, Check, Edit3, GripVertical } from "lucide-react";
import { Task } from "@/types/task";
import { getPriorityMeta } from "@/lib/task-meta";
import { Badge } from "@/components/ui/badge";
import { TaskCardActions } from "@/components/kanban/task-card-actions";
import { useKanbanStore } from "@/store/kanban-store";
import { useAuthStore } from "@/store/auth-store";

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const { openDetail, moveTaskStatus } = useKanbanStore();
  const { user } = useAuthStore();
  const [isDragging, setIsDragging] = useState(false);

  const hasMyChecklistPart = Boolean(
    user?.id && task.checklists?.some((c) => c.assignee?.id === user.id)
  );

  const formattedDate = task.due_date
    ? new Date(task.due_date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      })
    : null;

  return (
    <article
      draggable={task.status !== "done"}
      onDragStart={(e) => {
        if (task.status === "done") {
          e.preventDefault();
          return;
        }

        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
        setIsDragging(true);
      }}
      onDragEnd={() => setIsDragging(false)}
      className={`group relative rounded-xl border bg-card p-4 shadow-sm transition-all select-none ${
        isDragging
          ? "opacity-40 border-palette-olive border-dashed scale-[0.98]"
          : "border-border hover:border-palette-sage/60 hover:shadow-md cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Priority, Grip Indicator & Due Date Header */}
      <div className="flex items-start justify-between gap-2 pb-2">
        <div className="flex items-center gap-1.5">
          <span
            className="text-muted-foreground/50 group-hover:text-palette-brown transition-colors"
            title="Tarik untuk memindahkan tugas"
            aria-label="Tarik untuk memindahkan tugas"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>
          <Badge variant={getPriorityMeta(task.priority).badgeVariant}>
            {task.priority}
          </Badge>
        </div>
        {formattedDate && (
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{formattedDate}</span>
          </div>
        )}
      </div>

      {/* Title & Description (Clickable to open Detail) */}
      <div
        onClick={() => openDetail(task)}
        className="cursor-pointer space-y-1.5 focus:outline-none"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetail(task);
          }
        }}
      >
        <h4 className="text-sm font-semibold text-foreground leading-snug group-hover:text-palette-brown transition-colors">
          {task.title}
        </h4>

        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-sans">
            {task.description}
          </p>
        )}
      </div>

      {/* Footer Info & Quick Status Actions */}
      <div className="mt-4 flex flex-col gap-2 border-t border-border/60 pt-3">
        {task.checklistSummary && task.checklistSummary.total > 0 && (
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-palette-brown">
            <div className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-palette-olive" />
              <span>
                {task.checklistSummary.completed}/{task.checklistSummary.total} selesai
              </span>
            </div>
            {hasMyChecklistPart && (
              <span className="rounded-full bg-palette-olive/15 px-2 py-0.5 text-[10px] font-heading font-semibold uppercase tracking-wider text-palette-olive">
                Bagian Tugas Kamu
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-palette-sage/20 text-[10px] font-bold text-palette-brown uppercase">
              {task.assignee_name ? task.assignee_name.charAt(0) : "U"}
            </div>
            <span className="truncate max-w-[120px] font-medium text-palette-brown">
              {task.assignee_name || "Unassigned"}
            </span>
          </div>

          <button
            type="button"
            draggable={false}
            onClick={(e) => {
              e.stopPropagation();
              openDetail(task);
            }}
            className="flex items-center gap-1 text-[11px] text-palette-olive hover:underline"
            title="Edit Detail"
            aria-label="Edit Detail Tugas"
          >
            <Edit3 className="h-3 w-3" />
            <span>Detail</span>
          </button>
        </div>

        <TaskCardActions
          taskId={task.id}
          status={task.status}
          onMoveStatus={moveTaskStatus}
        />
      </div>
    </article>
  );
}
