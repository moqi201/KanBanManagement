"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreateDivisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, slug: string) => Promise<boolean>;
}

export function CreateDivisionModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateDivisionModalProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;
    setIsSubmitting(true);
    const ok = await onSubmit(name.trim(), slug.trim());
    setIsSubmitting(false);
    if (ok) {
      setName("");
      setSlug("");
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Divisi Baru"
      description="Tambahkan divisi baru ke dalam sistem Kanban."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="div-name" required>
            Nama Divisi
          </Label>
          <Input
            id="div-name"
            placeholder="Contoh: Divisi IT"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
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
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan Divisi"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
