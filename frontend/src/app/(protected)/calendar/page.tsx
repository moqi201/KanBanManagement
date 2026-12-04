"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useKanbanStore } from "@/store/kanban-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarView } from "@/components/calendar/calendar-view";
import { CreateTaskDialog } from "@/components/task/create-task-dialog";
import { TaskDetailDialog } from "@/components/task/task-detail-dialog";
import { DeleteTaskDialog } from "@/components/task/delete-task-dialog";
import { AppFooter } from "@/components/layout/app-footer";
import { BrandLogo } from "@/components/ui/brand-logo";
import { PageSessionSkeleton } from "@/components/ui/skeleton";

export default function CalendarPage() {
  const router = useRouter();
  const { user, isAuthenticated, isCheckingSession, logout } = useAuthStore();
  const { fetchTasks } = useKanbanStore();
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

  useEffect(() => {
    if (isAuthenticated && user?.role !== "platform_admin") {
      fetchTasks();
    }
  }, [isAuthenticated, user?.role, fetchTasks]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (isCheckingSession) {
    return <PageSessionSkeleton />;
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
        {/* Top Navigation Bar */}
        <header className="border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandLogo size={44} />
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

            <div className="hidden nav:flex items-center gap-2.5 rounded-full border border-border bg-palette-cream/35 px-4 py-1 text-xs text-muted-foreground font-sans">
              <div className="flex items-center gap-1.5 text-palette-brown">
                <Calendar className="h-3.5 w-3.5 text-palette-brown" />
                <time className="font-medium">{currentDate}</time>
              </div>
              <span className="text-border">•</span>
              <span className="font-heading font-bold uppercase tracking-wider text-palette-olive">
                Kalender Tugas
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pl-1.5 pr-3.5 shadow-sm">
                <div className="relative">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-palette-olive text-palette-cream text-xs font-bold font-heading uppercase">
                    {initials}
                  </div>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-palette-sage"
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

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                title="Keluar"
                aria-label="Keluar"
                className="gap-1.5 text-xs text-muted-foreground hover:text-destructive font-sans"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-palette-brown">
                Kalender Tugas {divisionLabel}
              </h2>
              <p className="text-sm text-muted-foreground font-sans mt-0.5">
                Pantau tenggat waktu dan jadwalkan ulang tugas divisi dengan seret dan lepas.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              className="gap-2 font-heading uppercase text-xs tracking-wider self-start sm:self-auto"
            >
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Papan Kerja
              </Link>
            </Button>
          </div>

          <CalendarView />
        </main>
      </div>

      <AppFooter />

      {/* Modals */}
      <CreateTaskDialog />
      <TaskDetailDialog />
      <DeleteTaskDialog />
    </div>
  );
}
