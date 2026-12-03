"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DivisionDiscussionRoom } from "@/components/discussion/division-discussion-room";
import { AppFooter } from "@/components/layout/app-footer";

export default function DiscussionsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isCheckingSession, logout } = useAuthStore();
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    setCurrentDate(
      new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  }, []);

  useEffect(() => {
    if (!isCheckingSession && !isAuthenticated) {
      router.push("/login");
    }
    if (!isCheckingSession && user?.role === "platform_admin") {
      router.replace("/dashboard");
    }
  }, [isCheckingSession, isAuthenticated, user, router]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground font-sans">
        Memeriksa sesi login...
      </div>
    );
  }

  if (!user || user.role === "platform_admin") {
    return null;
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "KM";

  const divisionLabel = user.division_name || user.division_id || "Divisi";

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <div>
        {/* Top Navigation Bar — Konsisten dengan Dashboard */}
        <header className="border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            {/* Left Brand & Division Info */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-palette-olive text-palette-cream font-heading font-bold text-sm shadow-sm">
                KM
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-lg font-bold uppercase tracking-wide text-palette-brown">
                    Kanban Board
                  </h1>
                  <Badge
                    variant={
                      user.division_id === "div-marketing" ? "marketing" : "it"
                    }
                  >
                    {divisionLabel}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground capitalize font-sans">
                  {user.role} Divisi
                </p>
              </div>
            </div>

            {/* Center Context Date Pill */}
            <div className="hidden nav:flex items-center gap-2.5 rounded-full border border-border bg-palette-cream/35 px-4 py-1 text-xs text-muted-foreground font-sans">
              <div className="flex items-center gap-1.5 text-palette-brown">
                <Calendar className="h-3.5 w-3.5 text-palette-brown" />
                <time className="font-medium">{currentDate}</time>
              </div>
              <span className="text-border">•</span>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-palette-olive" />
                <span className="font-heading font-bold uppercase tracking-wider text-palette-olive">
                  Ruang Diskusi
                </span>
              </div>
            </div>

            {/* Right User Profile Pill & Actions */}
            <div className="flex items-center gap-2.5">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs font-heading uppercase tracking-wider"
              >
                <Link href="/dashboard">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Papan Kerja</span>
                  <span className="sm:hidden">Kembali</span>
                </Link>
              </Button>

              {/* Avatar Pill */}
              <div className="hidden md:flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pl-1.5 pr-3.5 shadow-sm">
                <div className="relative">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-palette-olive text-palette-cream text-xs font-bold font-heading uppercase">
                    {initials}
                  </div>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-600"
                    title="Status: Aktif / Online"
                    aria-label="Status: Aktif / Online"
                  />
                </div>

                <div className="text-left">
                  <p className="text-xs font-semibold leading-tight text-palette-brown">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground capitalize leading-tight font-sans">
                    {user.role} • {divisionLabel}
                  </p>
                </div>
              </div>

              {/* Logout Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="hidden sm:inline-flex h-8 gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                title="Keluar dari akun"
                aria-label="Keluar dari akun"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main Workspace — Konsisten dengan Dashboard */}
        <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
          {/* Workspace Title & Action */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold uppercase tracking-wider text-palette-brown">
                Ruang Diskusi {divisionLabel}
              </h2>
              <p className="text-sm text-muted-foreground">
                Koordinasi internal, diskusikan progres tugas, dan bagikan pembaruan dengan anggota divisi.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              className="gap-2 font-heading uppercase text-xs tracking-wider shrink-0"
            >
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Papan Kerja
              </Link>
            </Button>
          </div>

          <DivisionDiscussionRoom
            currentUserId={user.id}
            divisionName={divisionLabel}
          />
        </main>
      </div>

      <AppFooter divisionName={divisionLabel} />
    </div>
  );
}