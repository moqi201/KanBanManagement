"use client";

import React, { useMemo, useState } from "react";
import { Task } from "@/types/task";
import {
  buildMonthGrid,
  buildWeekGrid,
  type CalendarDayCell,
} from "@/lib/calendar-utils";
import { useKanbanStore } from "@/store/kanban-store";
import {
  CalendarToolbar,
  type CalendarMode,
} from "@/components/calendar/calendar-toolbar";
import { CalendarGrid } from "@/components/calendar/calendar-grid";

export function CalendarView() {
  const { tasks } = useKanbanStore();
  const [mode, setMode] = useState<CalendarMode>("month");
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());

  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear - 3; y <= currentYear + 3; y++) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  const cells: CalendarDayCell[] = useMemo(() => {
    if (mode === "week") {
      return buildWeekGrid(anchorDate);
    }
    return buildMonthGrid(anchorDate.getFullYear(), anchorDate.getMonth());
  }, [mode, anchorDate]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.due_date) continue;
      const dateKey = task.due_date.slice(0, 10);
      const list = map.get(dateKey) || [];
      list.push(task);
      map.set(dateKey, list);
    }
    return map;
  }, [tasks]);

  return (
    <section className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <CalendarToolbar
        anchorDate={anchorDate}
        mode={mode}
        yearOptions={yearOptions}
        onPrev={() =>
          setAnchorDate((prev) =>
            mode === "week"
              ? new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7)
              : new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
          )
        }
        onNext={() =>
          setAnchorDate((prev) =>
            mode === "week"
              ? new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7)
              : new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
          )
        }
        onToday={() => setAnchorDate(new Date())}
        onMonthChange={(m) =>
          setAnchorDate((prev) => new Date(prev.getFullYear(), m, 1))
        }
        onYearChange={(y) =>
          setAnchorDate((prev) => new Date(y, prev.getMonth(), 1))
        }
        onModeChange={setMode}
      />

      <CalendarGrid cells={cells} tasksByDate={tasksByDate} />
    </section>
  );
}
