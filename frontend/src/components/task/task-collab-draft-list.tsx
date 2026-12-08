"use client";

import React from "react";
import { Plus, X } from "lucide-react";
import { CreateTaskChecklistDraft } from "@/types/task";
import { SimpleMemberOption } from "@/hooks/use-division-members";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TaskCollabDraftListProps {
  checklists: CreateTaskChecklistDraft[];
  onChange: React.Dispatch<React.SetStateAction<CreateTaskChecklistDraft[]>>;
  members: SimpleMemberOption[];
  defaultAssigneeId: string | null;
}

/**
 * Form repeater for assigning optional collaborator-specific checklist drafts
 * while creating a new task.
 */
export function TaskCollabDraftList({
  checklists,
  onChange,
  members,
  defaultAssigneeId,
}: TaskCollabDraftListProps) {
  return (
    <div className="space-y-2 rounded-lg border border-border bg-palette-cream/25 p-3">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs">Kolaborator & Tugas Spesifik</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange((prev) => [...prev, { title: "", assigneeId: defaultAssigneeId }])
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
                  onChange((prev) =>
                    prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                  )
                }
                placeholder="Tugas spesifik kolaborator..."
                className="flex-1 h-9 text-xs"
              />
              <select
                aria-label="Pilih kolaborator"
                value={item.assigneeId || ""}
                onChange={(e) =>
                  onChange((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, assigneeId: e.target.value || null } : c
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
                onClick={() => onChange((prev) => prev.filter((_, i) => i !== idx))}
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
  );
}
