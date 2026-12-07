"use client";

import React from "react";
import { Task } from "@/types/task";
import type { CalendarDayCell } from "@/lib/calendar-utils";
import { CalendarTaskItem } from "@/components/calendar/calendar-task-item";

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

interface CalendarGridProps {
  cells: CalendarDayCell[];
  tasksByDate: Map<string, Task[]>;
}

export function CalendarGrid({ cells, tasksByDate }: CalendarGridProps) {
  return (
    <>
      <div className="grid grid-cols-7 border-b border-border bg-palette-cream/20">
        {DAY_HEADERS.map((day, idx) => (
          <div
            key={day}
            className={`py-2 text-center font-heading text-xs font-bold uppercase tracking-wider ${
              idx === 0 ? "text-[#6E3511]" : "text-palette-brown/80"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-fr">
        {cells.map((cell) => {
          const dayTasks = tasksByDate.get(cell.dateStr) || [];
          return (
            <div
              key={cell.dateStr}
              className={`min-h-[110px] sm:min-h-[128px] border-b border-r border-border p-1.5 sm:p-2 ${
                cell.isCurrentMonth
                  ? "bg-card"
                  : "bg-palette-cream/15 text-muted-foreground"
              }`}
            >
              <div className="flex items-center justify-end gap-1 mb-1.5">
                {cell.monthShortLabel && (
                  <span className="text-[10px] font-heading uppercase tracking-wider text-muted-foreground">
                    {cell.monthShortLabel}
                  </span>
                )}
                <span
                  className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-xs font-heading font-semibold ${
                    cell.isToday
                      ? "bg-palette-olive text-palette-cream"
                      : cell.isCurrentMonth
                      ? "text-palette-brown"
                      : "text-muted-foreground/60"
                  }`}
                >
                  {cell.dayNumber}
                </span>
              </div>

              <div className="space-y-1">
                {dayTasks.map((task) => (
                  <CalendarTaskItem key={task.id} task={task} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
