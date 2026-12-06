"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { taskSchema, type TaskFormValues } from "@/lib/validation/task-schema";
import { CreateTaskChecklistDraft } from "@/types/task";
import { memberApi } from "@/services/member-api";
import { useKanbanStore } from "@/store/kanban-store";
import { useAuthStore } from "@/store/auth-store";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateTaskDialog() {
  const { isCreateOpen, isSubmitting, addTask, closeCreate } = useKanbanStore();
  const { user } = useAuthStore();
  const [checklists, setChecklists] = useState<CreateTaskChecklistDraft[]>([]);
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (!isCreateOpen) return;
    let active = true;
    memberApi
      .getMembers()
      .then((list) => {
        if (!active) return;
        const activeList = list
          .filter(
            (m: { status?: string; isActive?: boolean }) =>
              m.status === "active" || m.isActive === true
          )
          .map((m) => ({ id: m.id, name: m.name }));

        if (user && !activeList.some((m) => m.id === user.id)) {
          activeList.unshift({ id: user.id, name: user.name });
        }

        setMembers(activeList);
      })
      .catch(() => {
        if (active && user) {
          setMembers([{ id: user.id, name: user.name }]);
        }
      });
    return () => {
      active = false;
    };
  }, [isCreateOpen, user]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      assigned_to: user?.name || "",
      due_date: "",
    },
  });

  const onSubmit = async (values: TaskFormValues) => {
    const validChecklists = checklists
      .filter((c) => c.title.trim().length > 0)
      .map((c) => ({ title: c.title.trim(), assigneeId: c.assigneeId }));

    const success = await addTask({
      title: values.title,
      description: values.description,
      priority: values.priority,
      assigned_to: user?.id,
      due_date: values.due_date,
      checklists: validChecklists.length > 0 ? validChecklists : undefined,
    });

    if (success) {
      setChecklists([]);
      reset();
    }
  };

  const handleClose = () => {
    setChecklists([]);
    reset();
    closeCreate();
  };

  return (
    <Modal
      isOpen={isCreateOpen}
      onClose={handleClose}
      title="Tambah Tugas Baru"
      description={`Buat tugas baru untuk divisi ${user?.division_name || user?.division_id}.`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="create-title" required>
            Judul Tugas
          </Label>
          <Input
            id="create-title"
            placeholder="Contoh: Optimasi Halaman Landing Page"
            error={Boolean(errors.title)}
            {...register("title")}
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="create-desc">Deskripsi Tugas</Label>
          <textarea
            id="create-desc"
            rows={3}
            placeholder="Rincian informasi atau instruksi pelaksanaan tugas..."
            className="flex w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive focus-visible:ring-offset-1 font-sans"
            {...register("description")}
          />
        </div>

        {/* Kolaborator & Subtugas Spesifik */}
        <div className="space-y-2 rounded-lg border border-border bg-palette-cream/25 p-3">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs">Kolaborator & Tugas Spesifik</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setChecklists((prev) => [
                  ...prev,
                  { title: "", assigneeId: user?.id || null },
                ])
              }
              className="h-7 gap-1 px-2 text-[11px] font-heading uppercase tracking-wider"
            >
              <Plus className="h-3 w-3" />
              Tambah Kolaborator
            </Button>
          </div>

          {checklists.length === 0 ? (
            <p className="text-[11px] text-muted-foreground font-sans">
              Opsional: Tambahkan pembagian tugas spesifik untuk masing-masing kolaborator.
            </p>
          ) : (
            <div className="space-y-2">
              {checklists.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={item.title}
                    onChange={(e) =>
                      setChecklists((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, title: e.target.value } : c
                        )
                      )
                    }
                    placeholder="Tugas spesifik kolaborator..."
                    className="flex-1 h-9 text-xs"
                  />
                  <select
                    aria-label="Pilih kolaborator"
                    value={item.assigneeId || ""}
                    onChange={(e) =>
                      setChecklists((prev) =>
                        prev.map((c, i) =>
                          i === idx
                            ? { ...c, assigneeId: e.target.value || null }
                            : c
                        )
                      )
                    }
                    className="h-9 max-w-[130px] rounded-md border border-border bg-card px-2 text-xs text-palette-brown font-sans"
                  >
                    <option value="">Tanpa PIC</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setChecklists((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Hapus baris"
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-card hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="create-priority" required>
              Tingkat Prioritas
            </Label>
            <select
              id="create-priority"
              className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-palette-olive"
              {...register("priority")}
            >
              <option value="low">Rendah (Low)</option>
              <option value="medium">Sedang (Medium)</option>
              <option value="high">Tinggi (High)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-due">Tenggat Waktu (Due Date)</Label>
            <Input
              id="create-due"
              type="date"
              {...register("due_date")}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="font-heading uppercase tracking-wider"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Tugas"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
