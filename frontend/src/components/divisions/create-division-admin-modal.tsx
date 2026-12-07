"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Division } from "@/services/division-api";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreateDivisionAdminModalProps {
  division: Division | null;
  onClose: () => void;
  onSubmit: (
    divisionId: string,
    payload: { name: string; email: string; password: string }
  ) => Promise<boolean>;
}

export function CreateDivisionAdminModal({
  division,
  onClose,
  onSubmit,
}: CreateDivisionAdminModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    setShowPassword(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!division || password.length < 12) return;
    setIsSubmitting(true);
    const ok = await onSubmit(division.id, { name, email, password });
    setIsSubmitting(false);
    if (ok) {
      setName("");
      setEmail("");
      setPassword("");
      handleClose();
    }
  };

  return (
    <Modal
      isOpen={Boolean(division)}
      onClose={handleClose}
      title="Tambah Division Admin"
      description={`Buat akun admin untuk divisi ${division?.name || ""}.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="admin-name" required>
            Nama Lengkap
          </Label>
          <Input
            id="admin-name"
            placeholder="Contoh: Andi Wijaya"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting || password.length < 12}>
            {isSubmitting ? "Menyimpan..." : "Buat Division Admin"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
