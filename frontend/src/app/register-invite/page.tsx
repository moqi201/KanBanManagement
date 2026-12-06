"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Lock, Mail, User } from "lucide-react";
import { inviteApi, type PublicInviteInfo } from "@/services/invite-api";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function RegisterInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [inviteInfo, setInviteInfo] = useState<PublicInviteInfo | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoadError("Token undangan tidak ditemukan pada tautan.");
      setIsLoadingInfo(false);
      return;
    }

    let active = true;
    setIsLoadingInfo(true);
    inviteApi
      .getPublicInviteInfo(token)
      .then((info) => {
        if (!active) return;
        setInviteInfo(info);
        if (info.targetRole === "division_admin" && info.availableDivisions.length > 0) {
          setDivisionId(info.availableDivisions[0].id);
        }
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : "Tautan undangan tidak valid atau sudah kedaluwarsa."
        );
      })
      .finally(() => {
        if (active) setIsLoadingInfo(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteInfo || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await inviteApi.registerViaInvite(token, {
        name: name.trim(),
        email: email.trim(),
        password,
        divisionId:
          inviteInfo.targetRole === "division_admin" ? divisionId : undefined,
      });
      setIsSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Registrasi gagal. Silakan coba lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center pb-1">
            <BrandLogo size={64} className="rounded-xl" />
          </div>
          <h1 className="font-heading text-2xl font-bold uppercase tracking-wider text-palette-brown">
            Registrasi Undangan
          </h1>
          <p className="text-sm text-muted-foreground font-sans">
            Lengkapi data akun Anda untuk bergabung ke Kanban Portal.
          </p>
        </div>

        <Card className="border-border shadow-sm">
          {isLoadingInfo ? (
            <CardContent className="py-10 text-center text-sm text-muted-foreground font-sans">
              Memeriksa tautan undangan...
            </CardContent>
          ) : loadError ? (
            <CardContent className="py-8 space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="font-heading text-base font-bold uppercase text-palette-brown">
                  Undangan Tidak Valid
                </p>
                <p className="text-xs text-muted-foreground font-sans">
                  {loadError}
                </p>
              </div>
              <Button asChild variant="outline" className="font-heading uppercase text-xs tracking-wider">
                <Link href="/login">Kembali ke Halaman Login</Link>
              </Button>
            </CardContent>
          ) : isSuccess ? (
            <CardContent className="py-8 space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-palette-olive/15 text-palette-olive">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="font-heading text-base font-bold uppercase text-palette-brown">
                  Registrasi Berhasil!
                </p>
                <p className="text-xs text-muted-foreground font-sans">
                  Akun Anda telah aktif. Mengalihkan ke halaman login...
                </p>
              </div>
            </CardContent>
          ) : inviteInfo ? (
            <>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">
                  {inviteInfo.targetRole === "division_admin"
                    ? "Daftar Sebagai Admin Divisi"
                    : "Daftar Sebagai Anggota Divisi"}
                </CardTitle>
                <CardDescription>
                  {inviteInfo.targetRole === "division_admin"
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

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Divisi */}
                  {inviteInfo.targetRole === "division_admin" ? (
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
                          onChange={(e) => setDivisionId(e.target.value)}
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
                        onChange={(e) => setName(e.target.value)}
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
                        onChange={(e) => setEmail(e.target.value)}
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
                        onChange={(e) => setPassword(e.target.value)}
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
                      (inviteInfo.targetRole === "division_admin" &&
                        inviteInfo.availableDivisions.length === 0)
                    }
                    className="w-full gap-2 font-heading uppercase tracking-wider"
                  >
                    {isSubmitting ? "Mendaftarkan..." : "Daftar & Aktifkan Akun"}
                    {!isSubmitting && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </form>
              </CardContent>
            </>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

export default function RegisterInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground font-sans">
          Memuat halaman registrasi...
        </div>
      }
    >
      <RegisterInviteContent />
    </Suspense>
  );
}
