"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { inviteApi, type PublicInviteInfo } from "@/services/invite-api";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Card } from "@/components/ui/card";
import { RegisterInviteForm } from "@/components/auth/register-invite-form";
import { RegisterInviteStatus } from "@/components/auth/register-invite-status";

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
            <RegisterInviteStatus mode="loading" />
          ) : loadError ? (
            <RegisterInviteStatus mode="error" errorMessage={loadError} />
          ) : isSuccess ? (
            <RegisterInviteStatus mode="success" />
          ) : inviteInfo ? (
            <RegisterInviteForm
              inviteInfo={inviteInfo}
              divisionId={divisionId}
              name={name}
              email={email}
              password={password}
              isSubmitting={isSubmitting}
              submitError={submitError}
              onDivisionChange={setDivisionId}
              onNameChange={setName}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onSubmit={handleSubmit}
            />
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
