"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, MessageSquare, Plus } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useKanbanStore } from "@/store/kanban-store";
import { useDiscussionNotifications } from "@/hooks/use-discussion-notifications";
import { ProtectedHeader } from "@/components/layout/protected-header";
import { PageSectionHeader } from "@/components/layout/page-section-header";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { KanbanStats } from "@/components/kanban/kanban-stats";
import { KanbanFilterBar } from "@/components/kanban/kanban-filter-bar";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { CreateTaskDialog } from "@/components/task/create-task-dialog";
import { TaskDetailDialog } from "@/components/task/task-detail-dialog";
import { DeleteTaskDialog } from "@/components/task/delete-task-dialog";
import { PlatformAdminView } from "@/components/divisions/platform-admin-view";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const {
    tasks,
    isLoading,
    error,
    fetchTasks,
    openCreate,
    search,
    statusFilter,
    priorityFilter,
    onlyMyTasks,
  } = useKanbanStore();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const isPlatformAdmin = user?.role === "platform_admin";
  const { unreadCount } = useDiscussionNotifications({
    userId: user?.id,
    userName: user?.name,
    divisionId: user?.division_id,
    enabled: isAuthenticated && !isPlatformAdmin,
  });

  useEffect(() => {
    if (isAuthenticated && user && user.role !== "platform_admin") {
      fetchTasks();
    }
  }, [isAuthenticated, user, fetchTasks]);

  if (!user) return null;

  const displayTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) {
      return false;
    }

    if (priorityFilter !== "all" && t.priority !== priorityFilter) {
      return false;
    }

    if (search.trim() !== "") {
      const q = search.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = (t.description || "").toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }

    if (onlyMyTasks && user) {
      const isMine =
        t.assigned_to === user.id ||
        (t.assignee_name &&
          t.assignee_name.toLowerCase() === user.name.toLowerCase()) ||
        t.assignees?.some((a) => a.id === user.id) ||
        t.checklists?.some((c) => c.assignee?.id === user.id);
      if (!isMine) return false;
    }

    return true;
  });

  const inProgressCount = displayTasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const divisionLabel = user.division_name || user.division_id;
  const currentDate = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <>
      <ProtectedHeader
        activeTasksCount={!isPlatformAdmin ? inProgressCount : undefined}
        showMembersLink
        onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
      />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        {isPlatformAdmin ? (
          <PlatformAdminView />
        ) : (
          <>
            <PageSectionHeader
              title={`Papan Kerja ${divisionLabel}`}
              description="Kelola tugas, delegasikan pekerjaan, dan perbarui progres divisi secara langsung."
              actions={
                <>
                  <Button
                    asChild
                    variant="outline"
                    className="gap-2 font-heading uppercase text-xs tracking-wider"
                  >
                    <Link href="/discussions">
                      <MessageSquare className="h-4 w-4" />
                      <span>Ruang Diskusi</span>
                      {unreadCount > 0 && (
                        <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-palette-olive px-1.5 text-[10px] font-bold text-palette-cream">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="gap-2 font-heading uppercase text-xs tracking-wider"
                  >
                    <Link href="/calendar">
                      <Calendar className="h-4 w-4" />
                      Kalender
                    </Link>
                  </Button>

                  <Button
                    onClick={openCreate}
                    className="gap-2 font-heading uppercase text-xs tracking-wider"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Tugas
                  </Button>
                </>
              }
            />

            <KanbanStats tasks={displayTasks} />
            <KanbanFilterBar />
            <KanbanBoard
              tasks={displayTasks}
              totalRawTasks={tasks.length}
              isLoading={isLoading}
              error={error}
            />
          </>
        )}
      </main>

      {!isPlatformAdmin && (
        <>
          <CreateTaskDialog />
          <TaskDetailDialog />
          <DeleteTaskDialog />
        </>
      )}

      <MobileNavDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        user={user}
        currentDate={currentDate}
        activeTasksCount={inProgressCount}
        onOpenCreateTask={openCreate}
        onLogout={handleLogout}
      />
    </>
  );
}