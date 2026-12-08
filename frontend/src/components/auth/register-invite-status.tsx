"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";

interface RegisterInviteStatusProps {
  mode: "loading" | "error" | "success";
  errorMessage?: string | null;
}

/**
 * Feedback cards for loading, invalid-token error, and registration success states.
 */
export function RegisterInviteStatus({
  mode,
  errorMessage,
}: RegisterInviteStatusProps) {
  if (mode === "loading") {
    return (
      <CardContent className="py-10 text-center text-sm text-muted-foreground font-sans">
        Memeriksa tautan undangan...
      </CardContent>
    );
  }

  if (mode === "error") {
    return (
      <CardContent className="py-8 space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <p className="font-heading text-base font-bold uppercase text-palette-brown">
            Undangan Tidak Valid
          </p>
          <p className="text-xs text-muted-foreground font-sans">{errorMessage}</p>
        </div>
        <Button
          asChild
          variant="outline"
          className="font-heading uppercase text-xs tracking-wider"
        >
          <Link href="/login">Kembali ke Halaman Login</Link>
        </Button>
      </CardContent>
    );
  }

  return (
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
  );
}
