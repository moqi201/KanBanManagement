"use client";

import React, { useState } from "react";
import { CheckSquare, Lock, Plus, Square, Trash2, User } from "lucide-react";
import { taskChecklistApi } from "@/services/task-api";
import { toast } from "@/store/toast-store";
import type { Task } from "@/types/task";

interface Props {
  task: Task;
  currentUser: { id: string; role: string };
  members: Array<{ id: string; name: string }>;
  onTaskUpdated: (updatedTask: Task) => void;
}

export function TaskCollabChecklistPanel({
  task,
  currentUser,
  members,
  onTaskUpdated,
}: Props) {
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newAssigneeId, setNewAssigneeId] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const checklists = task.checklists ?? [];
  const total = task.checklistSummary?.total ?? checklists.length;
  const completed =
    task.checklistSummary?.completed ??
    checklists.filter((c) => c.isCompleted).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isAllCompleted = total === 0 || completed === total;

  const canManageStructure =
    currentUser.role === "division_admin" ||
    currentUser.role === "platform_admin" ||
    task.created_by === currentUser.id;

  const handleToggle = async (itemId: string, currentVal: boolean) => {
    try {
      setLoadingItemId(itemId);
      const updated = await taskChecklistApi.toggleItem(
        task.id,
        itemId,
        !currentVal
      );
      onTaskUpdated(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memperbarui ceklis.");
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleAdd = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!newTitle.trim() || isAdding) return;
    try {
      setIsAdding(true);
      const updated = await taskChecklistApi.addItem(task.id, {
        title: newTitle.trim(),
        assigneeId: newAssigneeId || null,
      });
      onTaskUpdated(updated);
      setNewTitle("");
      setNewAssigneeId("");
      toast.success("Bagian tugas kolaborasi ditambahkan");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menambah bagian tugas.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    try {
      setLoadingItemId(itemId);
      const updated = await taskChecklistApi.deleteItem(task.id, itemId);
      onTaskUpdated(updated);
      toast.info("Bagian tugas dihapus");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus bagian tugas.");
    } finally {
      setLoadingItemId(null);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-border bg-palette-cream/25 p-3.5">
      {/* Header Progres Kolaborasi */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-heading text-xs font-bold uppercase tracking-wider text-palette-brown">
          Progres Kolaborasi
        </span>
        <span className="text-xs font-heading font-bold text-palette-olive">
          {percentage}% ({completed}/{total} selesai)
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full border border-border bg-palette-cream">
        <div
          className="h-full bg-palette-olive transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {!isAllCompleted && (
        <div className="flex items-center gap-1.5 text-[11px] text-palette-brown/80 font-sans">
          <Lock className="h-3 w-3 shrink-0 text-palette-olive" />
          <span>Selesaikan seluruh checklist kolaborasi untuk membuka status Done.</span>
        </div>
      )}

      {/* Daftar Checklist 3 Kolom (Kiri: Checkbox | Tengah: Nama | Kanan: @Assignee) */}
      {checklists.length > 0 && (
        <div className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
          {checklists.map((item) => {
            const isBusy = loadingItemId === item.id;
            return (
              <div
                key={item.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 py-2 text-xs"
              >
                {/* Kolom Kiri: Checkbox */}
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleToggle(item.id, item.isCompleted)}
                  aria-label={item.isCompleted ? "Tandai belum selesai" : "Tandai selesai"}
                  className="text-palette-olive hover:opacity-80 disabled:opacity-50"
                >
                  {item.isCompleted ? (
                    <CheckSquare className="h-4 w-4 text-palette-olive" />
                  ) : (
                    <Square className="h-4 w-4 text-palette-brown/50" />
                  )}
                </button>

                {/* Kolom Tengah: Nama Bagian Tugas */}
                <span
                  className={`min-w-0 truncate font-sans ${
                    item.isCompleted
                      ? "line-through text-muted-foreground"
                      : "text-palette-brown font-medium"
                  }`}
                >
                  {item.title}
                </span>

                {/* Kolom Kanan: Badge @Nama + Hapus */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.assignee && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-palette-sage/20 px-2 py-0.5 text-[10px] font-semibold text-palette-brown">
                      <User className="h-2.5 w-2.5" />
                      @{item.assignee.name}
                    </span>
                  )}
                  {canManageStructure && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item.id)}
                      aria-label="Hapus bagian tugas"
                      className="rounded p-0.5 text-muted-foreground hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Input Tambah Bagian Tugas Kolaborasi (tanpa nested <form>) */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              handleAdd();
            }
          }}
          placeholder="Tambah bagian tugas..."
          className="h-8 flex-1 min-w-[140px] rounded-md border border-border bg-card px-2.5 text-xs text-palette-brown placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive font-sans"
        />
        <select
          aria-label="Pilih penanggung jawab"
          value={newAssigneeId}
          onChange={(e) => setNewAssigneeId(e.target.value)}
          className="h-8 max-w-[130px] rounded-md border border-border bg-card px-2 text-xs text-palette-brown font-sans"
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
          onClick={() => handleAdd()}
          disabled={isAdding || !newTitle.trim()}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-[11px] font-heading font-semibold uppercase tracking-wider text-palette-brown hover:bg-palette-cream/50 disabled:opacity-50"
        >
          <Plus className="h-3 w-3" />
          Tambah
        </button>
      </div>
    </div>
  );
}