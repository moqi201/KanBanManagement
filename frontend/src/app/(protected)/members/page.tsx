"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Plus, Search, ShieldAlert } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { memberApi } from "@/services/member-api";
import { Member } from "@/types/member";
import { MemberFormValues } from "@/lib/validation/member-schema";
import { ProtectedHeader } from "@/components/layout/protected-header";
import { PageSectionHeader } from "@/components/layout/page-section-header";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { AddMemberDialog } from "@/components/members/add-member-dialog";
import { MemberTable } from "@/components/members/member-table";
import { CopyInviteLinkButton } from "@/components/shared/copy-invite-link-button";
import { MembersSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/store/toast-store";

export default function MembersPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdatingId, setIsUpdatingId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await memberApi.getMembers();
      setMembers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat anggota");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === "admin") {
      fetchMembers();
    }
  }, [isAuthenticated, user, fetchMembers]);

  if (!user) return null;

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-destructive/30 bg-card p-6 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-palette-brown">
            Akses Terbatas (403 Forbidden)
          </h2>
          <p className="text-xs text-muted-foreground font-sans leading-relaxed">
            Halaman Manajemen Anggota hanya dapat diakses oleh <strong>Admin Divisi</strong>.
          </p>
          <Button asChild className="w-full font-heading uppercase tracking-wider">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Board Kanban
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleAddMember = async (values: MemberFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await memberApi.addMember(values);
      await fetchMembers();
      toast.success(`Anggota "${values.name}" berhasil ditambahkan`);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menambahkan anggota";
      setError(msg);
      toast.error(msg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (member: Member) => {
    const nextStatus = member.status === "active" ? "inactive" : "active";
    setIsUpdatingId(member.id);
    try {
      await memberApi.updateMemberStatus(member.id, nextStatus);
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m))
      );
      toast.success(
        `Status ${member.name} diubah menjadi ${
          nextStatus === "active" ? "Aktif" : "Nonaktif"
        }`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengubah status";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsUpdatingId(null);
    }
  };

  const handleToggleRole = async (member: Member) => {
    const nextRole = member.role === "admin" ? "member" : "admin";
    setIsUpdatingId(member.id);
    try {
      await memberApi.updateMember(member.id, { role: nextRole });
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m))
      );
      toast.success(
        `Role ${member.name} diubah menjadi ${
          nextRole === "admin" ? "Admin" : "Member"
        }`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengubah role";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const divisionLabel = user.division_name || user.division_id;
  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <ProtectedHeader
        contextLabel="Kelola Anggota"
        onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
      />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        <PageSectionHeader
          title={`Daftar Anggota Divisi ${divisionLabel}`}
          description="Kelola hak akses dan status keaktifan anggota di tim divisi Anda."
          backHref="/dashboard"
          actions={
            <>
              <CopyInviteLinkButton label="Salin Link Undangan Member" />
              <Button
                onClick={() => setIsAddOpen(true)}
                className="gap-2 font-heading uppercase text-xs tracking-wider"
              >
                <Plus className="h-4 w-4" />
                Tambah Anggota
              </Button>
            </>
          }
        />

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Cari anggota berdasarkan nama atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <MembersSkeleton />
        ) : (
          <MemberTable
            members={filteredMembers}
            currentUserId={user.id}
            onToggleStatus={handleToggleStatus}
            onToggleRole={handleToggleRole}
            isUpdating={isUpdatingId}
          />
        )}
      </main>

      <AddMemberDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddMember}
        isSubmitting={isSubmitting}
        divisionName={divisionLabel}
      />

      <MobileNavDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        user={user}
        onLogout={handleLogout}
      />
    </>
  );
}
