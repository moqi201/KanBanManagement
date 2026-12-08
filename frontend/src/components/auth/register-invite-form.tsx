"use client";

import React from "react";
import { AlertCircle, ArrowRight, Lock, Mail, User } from "lucide-react";
import { type PublicInviteInfo } from "@/services/invite-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RegisterInviteFormProps {
  inviteInfo: PublicInviteInfo;
  divisionId: string;
  name: string;
  email: string;
  password: string;
  isSubmitting: boolean;
  submitError: string | null;
  onDivisionChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * Invite onboarding form supporting either locked division membership or selectable admin assignment.
 */
export function RegisterInviteForm({
  inviteInfo,
  divisionId,
  name,
  email,
  password,
  isSubmitting,
  submitError,
  onDivisionChange,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: RegisterInviteFormProps) {
  const isDivisionAdmin = inviteInfo.targetRole === "division_admin";

  return (
    <>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">
          {isDivisionAdmin
            ? "Daftar Sebagai Admin Divisi"
            : "Daftar Sebagai Anggota Divisi"}
        </CardTitle>
        <CardDescription>
          {isDivisionAdmin
            ? "Pilih divisi yang akan Anda kelola."
            : `Anda diundang untuk bergabung ke divisi ${
                inviteInfo.lockedDivision?.name || ""
              }.`}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {submitError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {isDivisionAdmin ? (
            <div className="space-y-1.5">
              <Label htmlFor="reg-division" required>
                Pilih Divisi
              </Label>
              {inviteInfo.availableDivisions.length === 0 ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
                  Semua divisi aktif sudah memiliki Admin Divisi.
                </p>
              ) : (
                <select
                  id="reg-division"
                  value={divisionId}
                  onChange={(e) => onDivisionChange(e.target.value)}
                  required
                  className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-palette-brown font-sans focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palette-olive"
                >
                  {inviteInfo.availableDivisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {div.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Divisi</Label>
              <div className="rounded-lg border border-border bg-palette-cream/40 px-3 py-2 text-sm font-semibold text-palette-brown font-sans">
                {inviteInfo.lockedDivision?.name || "Divisi"}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="reg-name" required>
              Nama Lengkap
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="reg-name"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email" required>
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="nama@kanban.com"
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-password" required>
              Kata Sandi
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder="Minimal 12 karakter"
                minLength={12}
                className="pl-9"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={
              isSubmitting ||
              (isDivisionAdmin && inviteInfo.availableDivisions.length === 0)
            }
            className="w-full gap-2 font-heading uppercase tracking-wider"
          >
            {isSubmitting ? "Mendaftarkan..." : "Daftar & Aktifkan Akun"}
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>
      </CardContent>
    </>
  );
}
