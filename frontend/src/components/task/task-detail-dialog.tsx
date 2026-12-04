"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Plus, Trash2, X } from "lucide-react";
import { taskSchema, type TaskFormValues } from "@/lib/validation/task-schema";
import { TaskPriority, TaskStatus } from "@/types/task";
import { useKanbanStore } from "@/store/kanban-store";
import { useAuthStore } from "@/store/auth-store";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TaskDetailDialog() {
  const {
    selectedTask,
    isDetailOpen,
    isSubmitting,
    closeDetail,
    updateTask,
    openDeleteConfirm,
    addChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
  } = useKanbanStore();
  const { user } = useAuthStore();
  const [newChecklistTitle, setNewChecklistTitle] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues & { status: TaskStatus }>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "todo",
      assigned_to: "",
      due_date: "",
    },
  });

  useEffect(() => {
    if (selectedTask) {
      reset({
        title: selectedTask.title,
        description: selectedTask.description || "",
        priority: selectedTask.priority,
        status: selectedTask.status,
        assigned_to: selectedTask.assignee_name || "",
        due_date: selectedTask.due_date || "",
      });
    }
  }, [selectedTask, reset]);

  if (!selectedTask) return null;

  const currentStatus = watch("status");
  const checklists = selectedTask.checklists || [];
  const totalChecklist = selectedTask.checklistSummary?.total ?? checklists.length;
  const completedChecklist =
    selectedTask.checklistSummary?.completed ??
    checklists.filter((c) => c.isCompleted).length;
  const progressPercent =
    totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;
  const isChecklistIncomplete = totalChecklist > 0 && completedChecklist < totalChecklist;

  const onSubmit = async (values: TaskFormValues & { status: TaskStatus }) => {
    const success = await updateTask(selectedTask.id, {
      title: values.title,
      description: values.description,
      priority: values.priority as TaskPriority,
      status: values.status,
      due_date: values.due_date,
    });

    if (success) {
      closeDetail();
    }
  };

  return (
    <Modal
      isOpen={isDetailOpen}
      onClose={closeDetail}
      title="Detail & Edit Tugas"
      description={`ID: #${selectedTask.id.slice(-6)} • Dibuat ${
        selectedTask.created_at
          ? new Date(selectedTask.created_at).toLocaleDateString("id-ID")
          : "-"
      }`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Status Quick Switcher */}
        <div className="space-y-1.5">
          <Label required>Status Alur Kerja</Label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "todo", label: "To Do" },
                { value: "in_progress", label: "In Progress" },
                { value: "done", label: "Done" },
              ] as const
            ).map((item) => {
              const isDoneBlocked = item.value === "done" && isChecklistIncomplete;
              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={isDoneBlocked}
                  onClick={() => setValue("status", item.value)}
                  title={
                    isDoneBlocked
                      ? "Selesaikan seluruh checklist kolaborator terlebih dahulu"
                      : undefined
                  }
                  className={`rounded-lg border py-2 text-xs font-semibold uppercase tracking-wider font-heading transition-all ${
                    currentStatus === item.value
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

        {/* Progres & Checklist Kolaborator */}
        <div className="space-y-2.5 rounded-lg border border-border bg-palette-cream/25 p-3">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs">Progres Kolaborasi</Label>
            <span className="text-xs font-heading font-bold text-palette-olive">
              {progressPercent}% ({completedChecklist}/{totalChecklist} selesai)
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-palette-cream border border-border">
            <div
              className="h-full bg-palette-olive transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {checklists.length > 0 && (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
              {checklists.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() =>
                      toggleChecklistItem(selectedTask.id, item.id, !item.isCompleted)
                    }
                    className="flex flex-1 items-center gap-2 text-left min-w-0"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        item.isCompleted
                          ? "border-palette-olive bg-palette-olive text-palette-cream"
                          : "border-palette-brown/40 bg-card"
                      }`}
                    >
                      {item.isCompleted && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`truncate font-sans ${
                        item.isCompleted
                          ? "line-through text-muted-foreground"
                          : "text-palette-brown"
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.assignee && (
                      <span className="rounded bg-palette-sage/20 px-1.5 py-0.5 text-[10px] font-medium text-palette-brown">
                        {item.assignee.name}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteChecklistItem(selectedTask.id, item.id)}
                      aria-label="Hapus checklist"
                      className="rounded p-0.5 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 pt-1">
            <Input
              value={newChecklistTitle}
              onChange={(e) => setNewChecklistTitle(e.target.value)}
              placeholder="Tambah checklist kolaborator..."
              className="h-8 flex-1 text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!newChecklistTitle.trim()}
              onClick={async () => {
                const trimmed = newChecklistTitle.trim();
                if (!trimmed) return;
                const ok = await addChecklistItem(
                  selectedTask.id,
                  trimmed,
                  user?.id || null
                );
                if (ok) setNewChecklistTitle("");
              }}
              className="h-8 gap-1 px-2.5 text-[11px] font-heading uppercase tracking-wider"
            >
              <Plus className="h-3 w-3" />
              Tambah
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-title" required>
            Judul Tugas
          </Label>
          <Input
            id="edit-title"
            error={Boolean(errors.title)}
            {...register("title")}
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-desc">Deskripsi</Label>
          <textarea
            id="edit-desc"
            rows={3}
            className="flex w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive focus-visible:ring-offset-1 font-sans"
            {...register("description")}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-priority" required>
              Prioritas
            </Label>
            <select
              id="edit-priority"
              className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-palette-olive"
              {...register("priority")}
            >
              <option value="low">Rendah (Low)</option>
              <option value="medium">Sedang (Medium)</option>
              <option value="high">Tinggi (High)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-due">Tenggat Waktu</Label>
            <Input id="edit-due" type="date" {...register("due_date")} />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={() => openDeleteConfirm(selectedTask)}
            disabled={isSubmitting}
            className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            Hapus Tugas
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeDetail}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="font-heading uppercase tracking-wider"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
