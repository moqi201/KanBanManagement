"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useKanbanStore } from "@/store/kanban-store";
import { ProtectedHeader } from "@/components/layout/protected-header";
import { PageSectionHeader } from "@/components/layout/page-section-header";
import { CalendarView } from "@/components/calendar/calendar-view";
import { CreateTaskDialog } from "@/components/task/create-task-dialog";
import { TaskDetailDialog } from "@/components/task/task-detail-dialog";
import { DeleteTaskDialog } from "@/components/task/delete-task-dialog";

export default function CalendarPage() {
  const router = useRouter();
  const { user, isAuthenticated, isCheckingSession } = useAuthStore();
  const { fetchTasks } = useKanbanStore();

  useEffect(() => {
    if (!isCheckingSession && user?.role === "platform_admin") {
      router.replace("/dashboard");
    }
  }, [isCheckingSession, user, router]);

  useEffect(() => {
    if (isAuthenticated && user?.role !== "platform_admin") {
      fetchTasks();
    }
  }, [isAuthenticated, user?.role, fetchTasks]);

  if (!user || user.role === "platform_admin") {
    return null;
  }

  const divisionLabel = user.division_name || user.division_id || "Divisi";

  return (
    <>
      <ProtectedHeader contextLabel="Kalender Tugas" />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        <PageSectionHeader
          title={`Kalender Tugas ${divisionLabel}`}
          description="Pantau progres dan tenggat waktu tugas divisi Anda."
          backHref="/dashboard"
        />

        <CalendarView />
      </main>

      <CreateTaskDialog />
      <TaskDetailDialog />
      <DeleteTaskDialog />
    </>
  );
}
