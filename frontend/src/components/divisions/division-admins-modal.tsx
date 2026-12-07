"use client";

import React from "react";
import { UserPlus } from "lucide-react";
import { Division } from "@/services/division-api";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface DivisionAdminItem {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

interface DivisionAdminsModalProps {
  division: Division | null;
  admins: DivisionAdminItem[];
  isLoading: boolean;
  onClose: () => void;
  onAddAdminClick: (division: Division) => void;
}

export function DivisionAdminsModal({
  division,
  admins,
  isLoading,
  onClose,
  onAddAdminClick,
}: DivisionAdminsModalProps) {
  return (
    <Modal
      isOpen={Boolean(division)}
      onClose={onClose}
      title={`Admin Divisi — ${division?.name || ""}`}
      description="Daftar Division Admin yang bertugas pada divisi ini."
    >
      <div className="space-y-3">
        {isLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground font-sans">
            Memuat daftar admin divisi...
          </p>
        ) : admins.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-palette-cream/25 p-5 text-center space-y-3">
            <p className="text-xs text-muted-foreground font-sans">
              Belum ada Admin Divisi yang ditugaskan pada divisi ini.
            </p>
            {division?.isActive && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const target = division;
                  onClose();
                  onAddAdminClick(target);
                }}
                className="gap-1.5 font-heading uppercase text-xs tracking-wider"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Tambah Admin
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-palette-cream/30 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-palette-olive text-palette-cream text-xs font-heading font-bold uppercase">
                    {admin.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-palette-brown truncate font-sans">
                      {admin.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate font-sans">
                      {admin.email}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-heading font-semibold uppercase tracking-wider shrink-0 ${
                    admin.isActive
                      ? "bg-palette-sage/25 text-palette-brown"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {admin.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
