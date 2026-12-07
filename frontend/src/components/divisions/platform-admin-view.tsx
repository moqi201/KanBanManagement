"use client";

import React, { useEffect, useState } from "react";
import { Building2, Plus } from "lucide-react";
import { divisionApi, type Division } from "@/services/division-api";
import { CopyInviteLinkButton } from "@/components/shared/copy-invite-link-button";
import { DivisionCard } from "@/components/divisions/division-card";
import {
  DivisionAdminsModal,
  type DivisionAdminItem,
} from "@/components/divisions/division-admins-modal";
import { CreateDivisionModal } from "@/components/divisions/create-division-modal";
import { CreateDivisionAdminModal } from "@/components/divisions/create-division-admin-modal";
import { Button } from "@/components/ui/button";

export function PlatformAdminView() {
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isCreateDivOpen, setIsCreateDivOpen] = useState(false);
  const [selectedDivision, setSelectedDivision] = useState<Division | null>(null);
  const [adminListDivision, setAdminListDivision] = useState<Division | null>(null);
  const [divisionAdmins, setDivisionAdmins] = useState<DivisionAdminItem[]>([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(false);

  const loadDivisions = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await divisionApi.getDivisions();
      setDivisions(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memuat daftar divisi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDivisions();
  }, []);

  const handleOpenAdminList = async (div: Division) => {
    setAdminListDivision(div);
    setIsLoadingAdmins(true);
    setDivisionAdmins([]);
    try {
      const admins = await divisionApi.getDivisionAdmins(div.id);
      setDivisionAdmins(admins);
    } catch {
      setDivisionAdmins([]);
    } finally {
      setIsLoadingAdmins(false);
    }
  };

  const handleCreateDivision = async (name: string, slug: string) => {
    setErrorMsg(null);
    try {
      await divisionApi.createDivision({ name, slug });
      await loadDivisions();
      return true;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuat divisi.");
      return false;
    }
  };

  const handleToggleStatus = async (division: Division) => {
    setErrorMsg(null);
    try {
      await divisionApi.updateDivisionStatus(division.id, !division.isActive);
      await loadDivisions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal mengubah status divisi.");
    }
  };

  const handleCreateAdmin = async (
    divisionId: string,
    payload: { name: string; email: string; password: string }
  ) => {
    setErrorMsg(null);
    try {
      await divisionApi.createDivisionAdmin(divisionId, payload);
      await loadDivisions();
      return true;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuat admin divisi.");
      return false;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold uppercase tracking-wide text-palette-brown">
            Manajemen Divisi & Admin
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola divisi perusahaan dan buat akun Division Admin untuk setiap divisi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <CopyInviteLinkButton label="Salin Link Registrasi Admin Divisi" />
          <Button
            onClick={() => setIsCreateDivOpen(true)}
            className="font-heading uppercase tracking-wider gap-2"
          >
            <Plus className="h-4 w-4" />
            Buat Divisi
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMsg}
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Memuat daftar divisi...</p>
      ) : divisions.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <Building2 className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            Belum ada divisi terdaftar. Klik tombol Buat Divisi untuk memulai.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {divisions.map((div) => (
            <DivisionCard
              key={div.id}
              division={div}
              onSelectCard={handleOpenAdminList}
              onToggleStatus={handleToggleStatus}
              onAddAdmin={setSelectedDivision}
            />
          ))}
        </div>
      )}

      <DivisionAdminsModal
        division={adminListDivision}
        admins={divisionAdmins}
        isLoading={isLoadingAdmins}
        onClose={() => setAdminListDivision(null)}
        onAddAdminClick={setSelectedDivision}
      />

      <CreateDivisionModal
        isOpen={isCreateDivOpen}
        onClose={() => setIsCreateDivOpen(false)}
        onSubmit={handleCreateDivision}
      />

      <CreateDivisionAdminModal
        division={selectedDivision}
        onClose={() => setSelectedDivision(null)}
        onSubmit={handleCreateAdmin}
      />
    </div>
  );
}
