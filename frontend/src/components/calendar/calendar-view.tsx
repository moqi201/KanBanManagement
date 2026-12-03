"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  ListTodo,
  Plus,
} from "lucide-react";
import { Task, TaskPriority, TaskStatus } from "@/types/task";
import {
  buildMonthGrid,
  buildWeekGrid,
  type CalendarDayCell,
} from "@/lib/calendar-utils";
import { useKanbanStore } from "@/store/kanban-store";
import { taskApi } from "@/services/task-api";
import { toast } from "@/store/toast-store";
import { Button } from "@/components/ui/button";

type CalendarMode = "month" | "week";
type DrawerTab = "unscheduled" | "done";

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function getStatusMeta(status: TaskStatus) {
  switch (status) {
    case "done":
      return {
        label: "Selesai",
        icon: <CheckCircle2 className="h-3 w-3 text-palette-sage" />,
        badgeClass: "bg-palette-sage/20 text-palette-brown",
      };
    case "in_progress":
      return {
        label: "Berjalan",
        icon: <Clock className="h-3 w-3 text-palette-olive" />,
        badgeClass: "bg-palette-olive/15 text-palette-olive",
      };
    default:
      return {
        label: "To Do",
        icon: <ListTodo className="h-3 w-3 text-palette-brown" />,
        badgeClass: "bg-palette-cream text-palette-brown",
      };
  }
}

function getPriorityDotClass(priority: TaskPriority) {
  switch (priority) {
    case "high":
      return "bg-[#6E3511]";
    case "medium":
      return "bg-palette-olive";
    default:
      return "bg-palette-sage";
  }
}

function getPriorityLabel(priority: TaskPriority) {
  switch (priority) {
    case "high":
      return "Tinggi";
    case "medium":
      return "Sedang";
    default:
      return "Rendah";
  }
}

export function CalendarView() {
  const { tasks, fetchTasks, openDetail, openCreate } = useKanbanStore();
  const [mode, setMode] = useState<CalendarMode>("month");
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("unscheduled");
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);

  const cells: CalendarDayCell[] = useMemo(() => {
    if (mode === "week") {
      return buildWeekGrid(anchorDate);
    }
    return buildMonthGrid(anchorDate.getFullYear(), anchorDate.getMonth());
  }, [mode, anchorDate]);

  const titleLabel = useMemo(() => {
    return anchorDate.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
  }, [anchorDate]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const rawDate = task.due_date;
      if (!rawDate) continue;
      const dateKey = rawDate.slice(0, 10);
      const list = map.get(dateKey) || [];
      list.push(task);
      map.set(dateKey, list);
    }
    return map;
  }, [tasks]);

  const unscheduledTasks = useMemo(() => {
    return tasks.filter((t) => !t.due_date);
  }, [tasks]);

  const drawerTasks = useMemo(() => {
    if (drawerTab === "done") {
      return unscheduledTasks.filter((t) => t.status === "done");
    }
    return unscheduledTasks.filter((t) => t.status !== "done");
  }, [unscheduledTasks, drawerTab]);

  const handlePrev = () => {
    setAnchorDate((prev) =>
      mode === "week"
        ? new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7)
        : new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNext = () => {
    setAnchorDate((prev) =>
      mode === "week"
        ? new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7)
        : new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleToday = () => {
    setAnchorDate(new Date());
  };

  const handleDropOnDate = async (e: React.DragEvent, targetDateStr: string) => {
    e.preventDefault();
    setDragOverDate(null);
    const taskId = e.dataTransfer.getData("text/plain");
    if (!taskId || reschedulingId === taskId) return;

    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const currentDue = (targetTask.due_date || "").slice(0, 10);
    if (currentDue === targetDateStr) return;

    setReschedulingId(taskId);
    try {
      await taskApi.rescheduleTask(taskId, targetDateStr);
      await fetchTasks();
      toast.success(`Tugas dijadwalkan ke ${targetDateStr}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menjadwalkan ulang tugas"
      );
    } finally {
      setReschedulingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-start">
      {/* Kolom Kiri — Toolbar & Grid Kalender */}
      <section className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {/* Toolbar Atas Kalender */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-palette-cream/35 px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrev}
              aria-label="Sebelumnya"
              className="h-9 w-9 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="h-9 px-3 text-xs font-heading uppercase tracking-wider"
            >
              Hari ini
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNext}
              aria-label="Berikutnya"
              className="h-9 w-9 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <h2 className="font-heading text-lg font-bold uppercase tracking-wider text-palette-brown">
            {titleLabel}
          </h2>

          {/* Segmented Control Minggu | Bulan */}
          <div
            role="group"
            aria-label="Mode tampilan kalender"
            className="inline-flex rounded-lg border border-border bg-background p-0.5"
          >
            <button
              type="button"
              onClick={() => setMode("week")}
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
              onClick={() => setMode("month")}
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

        {/* Header Nama Hari */}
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

        {/* Grid Tanggal */}
        <div className="grid grid-cols-7 auto-rows-fr">
          {cells.map((cell) => {
            const dayTasks = tasksByDate.get(cell.dateStr) || [];
            const isOver = dragOverDate === cell.dateStr;

            return (
              <div
                key={cell.dateStr}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverDate !== cell.dateStr) {
                    setDragOverDate(cell.dateStr);
                  }
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setDragOverDate(null);
                  }
                }}
                onDrop={(e) => handleDropOnDate(e, cell.dateStr)}
                className={`min-h-[110px] sm:min-h-[128px] border-b border-r border-border p-1.5 sm:p-2 transition-colors ${
                  isOver
                    ? "bg-palette-sage/20 ring-2 ring-inset ring-palette-olive"
                    : cell.isCurrentMonth
                    ? "bg-card"
                    : "bg-palette-cream/15 text-muted-foreground"
                }`}
              >
                {/* Angka Tanggal */}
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

                {/* Daftar Kartu Tugas pada Tanggal */}
                <div className="space-y-1">
                  {dayTasks.map((task) => {
                    const statusMeta = getStatusMeta(task.status);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", task.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onClick={() => openDetail(task)}
                        className="w-full text-left rounded-md border border-border bg-palette-cream/40 hover:bg-palette-cream/80 p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive"
                      >
                        <p className="text-[11px] font-semibold text-palette-brown line-clamp-2 leading-snug font-sans">
                          {task.title}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-1">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-heading uppercase tracking-wider ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.icon}
                            <span className="hidden sm:inline">
                              {statusMeta.label}
                            </span>
                          </span>
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${getPriorityDotClass(
                              task.priority
                            )}`}
                            title={`Prioritas: ${getPriorityLabel(task.priority)}`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kolom Kanan — Panel Laci Tugas Tanpa Jadwal */}
      <aside className="rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col">
        <div className="border-b border-border bg-palette-cream/35 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-palette-olive" />
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-palette-brown">
                Laci Tugas
              </h3>
            </div>
            <span className="rounded-full bg-palette-olive/15 px-2 py-0.5 text-xs font-heading font-bold text-palette-olive">
              {unscheduledTasks.length}
            </span>
          </div>

          {/* Tab Filter Belum diatur | Selesai */}
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-border bg-background p-0.5">
            <button
              type="button"
              onClick={() => setDrawerTab("unscheduled")}
              className={`rounded-md py-1.5 text-[11px] font-heading uppercase tracking-wider transition-colors ${
                drawerTab === "unscheduled"
                  ? "bg-palette-olive text-palette-cream font-semibold"
                  : "text-palette-brown hover:bg-palette-cream/50"
              }`}
            >
              Belum diatur
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab("done")}
              className={`rounded-md py-1.5 text-[11px] font-heading uppercase tracking-wider transition-colors ${
                drawerTab === "done"
                  ? "bg-palette-olive text-palette-cream font-semibold"
                  : "text-palette-brown hover:bg-palette-cream/50"
              }`}
            >
              Selesai
            </button>
          </div>
        </div>

        <div className="p-3 space-y-2.5 max-h-[520px] overflow-y-auto">
          {drawerTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-palette-cream/20 p-5 text-center">
              <p className="text-xs text-muted-foreground font-sans leading-relaxed">
                Tidak ada tugas tanpa jadwal. Seret ke suatu hari di kalender
                untuk menjadwalkannya.
              </p>
            </div>
          ) : (
            drawerTasks.map((task) => {
              const statusMeta = getStatusMeta(task.status);
              return (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", task.id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onClick={() => openDetail(task)}
                  className="group cursor-grab active:cursor-grabbing rounded-lg border border-border bg-palette-cream/30 hover:bg-palette-cream/60 p-3 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground/60 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-palette-brown leading-snug font-sans break-words">
                        {task.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-heading uppercase tracking-wider ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.icon}
                          {statusMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground font-sans">
                          <span
                            className={`h-2 w-2 rounded-full ${getPriorityDotClass(
                              task.priority
                            )}`}
                          />
                          {getPriorityLabel(task.priority)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-border bg-palette-cream/20 p-3">
          <Button
            type="button"
            variant="outline"
            onClick={openCreate}
            className="w-full gap-1.5 text-xs font-heading uppercase tracking-wider"
          >
            <Plus className="h-3.5 w-3.5" />
            Tugas baru tanpa jadwal
          </Button>
        </div>
      </aside>
    </div>
  );
}
