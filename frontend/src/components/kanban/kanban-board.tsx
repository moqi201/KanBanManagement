"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Task } from "@/types/task";
import { KanbanColumn } from "@/components/kanban/kanban-column";
import { KanbanBoardSkeleton } from "@/components/ui/skeleton";

interface KanbanBoardProps {
  tasks: Task[];
  totalRawTasks: number;
  isLoading: boolean;
  error: string | null;
}

export function KanbanBoard({
  tasks,
  totalRawTasks,
  isLoading,
  error,
}: KanbanBoardProps) {
  const todoTasks = tasks.filter((t) => t.status === "todo");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const doneTasks = tasks.filter((t) => t.status === "done");

  return (
    <>
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading && totalRawTasks === 0 ? (
        <KanbanBoardSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-start">
          <KanbanColumn
            status="todo"
            title="To Do"
            tasks={todoTasks}
            count={todoTasks.length}
          />
          <KanbanColumn
            status="in_progress"
            title="In Progress"
            tasks={inProgressTasks}
            count={inProgressTasks.length}
          />
          <KanbanColumn
            status="done"
            title="Done"
            tasks={doneTasks}
            count={doneTasks.length}
          />
        </div>
      )}
    </>
  );
}
