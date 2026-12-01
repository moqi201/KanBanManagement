"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import {
  memberSchema,
  type MemberFormValues,
} from "@/lib/validation/member-schema";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AddMemberDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (values: MemberFormValues) => Promise<boolean>;
  isSubmitting: boolean;
  divisionName: string;
}

export function AddMemberDialog({
  isOpen,
  onClose,
  onAdd,
  isSubmitting,
  divisionName,
}: AddMemberDialogProps) {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "member",
    },
  });

  const onSubmit = async (values: MemberFormValues) => {
    const success = await onAdd(values);
    if (success) {
      reset();
      setShowPassword(false);
      onClose();
    }
  };

  const handleClose = () => {
    reset();
    setShowPassword(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Tambah Anggota Divisi"
      description={`Daftarkan anggota baru ke dalam tim ${divisionName}.`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Input Nama Lengkap */}
        <div className="space-y-1.5">
          <Label htmlFor="member-name" required>
            Nama Lengkap
          </Label>
          <Input
            id="member-name"
            placeholder="Contoh: Budi Santoso"
            error={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        {/* Input Email Perusahaan */}
        <div className="space-y-1.5">
          <Label htmlFor="member-email" required>
            Email Perusahaan
          </Label>
          <Input
            id="member-email"
            type="email"
            placeholder="nama@kanban.com"
            error={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        {/* Input Password Awal (Minimal 12 Karakter) */}
        <div className="space-y-1.5">
          <Label htmlFor="member-password" required>
            Password Awal
          </Label>
          <div className="relative">
            <Input
              id="member-password"
              type={showPassword ? "text" : "password"}
              placeholder="Minimal 12 karakter"
              className="pr-10"
              error={Boolean(errors.password)}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Pilihan Hak Akses (Role) */}
        <div className="space-y-1.5">
          <Label htmlFor="member-role" required>
            Hak Akses (Role)
          </Label>
          <select
            id="member-role"
            className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-palette-olive font-sans"
            {...register("role")}
          >
            <option value="member">Member (Hanya Kelola Task)</option>
            <option value="admin">Admin Divisi (Kelola Task & Anggota)</option>
          </select>
          {errors.role && (
            <p className="text-xs text-destructive">{errors.role.message}</p>
          )}
        </div>

        {/* Tombol Aksi */}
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
            {isSubmitting ? "Menyimpan..." : "Tambah Anggota"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}