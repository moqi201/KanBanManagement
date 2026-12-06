"use client";

import React, { useEffect, useState } from "react";
import { Plus, UserPlus, Building2, Eye, EyeOff } from "lucide-react";
import { divisionApi, type Division } from "@/services/division-api";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CopyInviteLinkButton } from "@/components/shared/copy-invite-link-button";

export function PlatformAdminView() {
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // State Modal Buat Divisi
  const [isCreateDivOpen, setIsCreateDivOpen] = useState(false);
  const [divName, setDivName] = useState("");
  const [divSlug, setDivSlug] = useState("");
  const [isSubmittingDiv, setIsSubmittingDiv] = useState(false);

  // State Modal Buat Division Admin
  const [selectedDivision, setSelectedDivision] = useState<Division | null>(null);
  const [adminListDivision, setAdminListDivision] = useState<Division | null>(null);
  const [divisionAdmins, setDivisionAdmins] = useState<
    Array<{ id: string; name: string; email: string; isActive: boolean }>
  >([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(false);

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
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmittingAdmin, setIsSubmittingAdmin] = useState(false);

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

  const handleDivNameChange = (val: string) => {
    setDivName(val);
    setDivSlug(
      val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    );
  };

  const handleCreateDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!divName.trim() || !divSlug.trim()) return;
    setIsSubmittingDiv(true);
    setErrorMsg(null);
    try {
      await divisionApi.createDivision({ name: divName, slug: divSlug });
      setDivName("");
      setDivSlug("");
      setIsCreateDivOpen(false);
      await loadDivisions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuat divisi.");
    } finally {
      setIsSubmittingDiv(false);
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

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDivision || adminPassword.length < 12) return;
    setIsSubmittingAdmin(true);
    setErrorMsg(null);
    try {
      await divisionApi.createDivisionAdmin(selectedDivision.id, {
        name: adminName,
        email: adminEmail,
        password: adminPassword,
      });
      setSelectedDivision(null);
      setAdminName("");
      setAdminEmail("");
      setAdminPassword("");
      setShowPassword(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuat Division Admin.");
    } finally {
      setIsSubmittingAdmin(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">
            MANAJEMEN DIVISI & ADMIN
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
            <div
              key={div.id}
              onClick={() => handleOpenAdminList(div)}
              className="cursor-pointer rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col justify-between gap-4 transition-colors hover:border-palette-olive/50"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading font-semibold text-base">{div.name}</h3>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      div.isActive
                        ? "bg-emerald-500/15 text-emerald-700"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {div.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">slug: {div.slug}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleStatus(div);
                  }}
                >
                  {div.isActive ? "Nonaktifkan" : "Aktifkan"}
                </Button>

                <Button
                  type="button"
                  size="sm"
                  disabled={!div.isActive}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDivision(div);
                  }}
                  className="gap-1.5"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Tambah Admin
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Daftar Admin Divisi */}
      <Modal
        isOpen={Boolean(adminListDivision)}
        onClose={() => setAdminListDivision(null)}
        title={`Admin Divisi — ${adminListDivision?.name || ""}`}
        description="Daftar Division Admin yang bertugas pada divisi ini."
      >
        <div className="space-y-3">
          {isLoadingAdmins ? (
            <p className="py-6 text-center text-sm text-muted-foreground font-sans">
              Memuat daftar admin divisi...
            </p>
          ) : divisionAdmins.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-palette-cream/25 p-5 text-center space-y-3">
              <p className="text-xs text-muted-foreground font-sans">
                Belum ada Admin Divisi yang ditugaskan pada divisi ini.
              </p>
              {adminListDivision?.isActive && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    const div = adminListDivision;
                    setAdminListDivision(null);
                    setSelectedDivision(div);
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
              {divisionAdmins.map((admin) => (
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

      {/* Modal Buat Divisi */}
      <Modal
        isOpen={isCreateDivOpen}
        onClose={() => setIsCreateDivOpen(false)}
        title="Buat Divisi Baru"
        description="Tambahkan divisi baru ke dalam sistem Kanban."
      >
        <form onSubmit={handleCreateDivision} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="div-name" required>
              Nama Divisi
            </Label>
            <Input
              id="div-name"
              placeholder="Contoh: Divisi IT"
              value={divName}
              onChange={(e) => handleDivNameChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="div-slug" required>
              Slug Divisi
            </Label>
            <Input
              id="div-slug"
              placeholder="contoh: divisi-it"
              value={divSlug}
              onChange={(e) => setDivSlug(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateDivOpen(false)}
              disabled={isSubmittingDiv}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmittingDiv}>
              {isSubmittingDiv ? "Menyimpan..." : "Simpan Divisi"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah Division Admin */}
      <Modal
        isOpen={Boolean(selectedDivision)}
        onClose={() => {
          setSelectedDivision(null);
          setShowPassword(false);
        }}
        title="Tambah Division Admin"
        description={`Buat akun admin untuk divisi ${selectedDivision?.name || ""}.`}
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-name" required>
              Nama Lengkap
            </Label>
            <Input
              id="admin-name"
              placeholder="Contoh: Andi Wijaya"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-email" required>
              Email
            </Label>
            <Input
              id="admin-email"
              type="email"
              placeholder="admin.it@kanban.com"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-password" required>
              Password Awal (Minimal 12 Karakter)
            </Label>
            <div className="relative">
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimal 12 karakter"
                minLength={12}
                className="pr-10"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedDivision(null)}
              disabled={isSubmittingAdmin}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmittingAdmin || adminPassword.length < 12}
            >
              {isSubmittingAdmin ? "Menyimpan..." : "Buat Division Admin"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}