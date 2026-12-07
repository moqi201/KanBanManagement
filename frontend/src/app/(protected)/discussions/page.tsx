"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { ProtectedHeader } from "@/components/layout/protected-header";
import { PageSectionHeader } from "@/components/layout/page-section-header";
import { DivisionDiscussionRoom } from "@/components/discussion/division-discussion-room";

export default function DiscussionsPage() {
  const router = useRouter();
  const { user, isCheckingSession } = useAuthStore();

  useEffect(() => {
    if (!isCheckingSession && user?.role === "platform_admin") {
      router.replace("/dashboard");
    }
  }, [isCheckingSession, user, router]);

  if (!user || user.role === "platform_admin") {
    return null;
  }

  const divisionLabel = user.division_name || user.division_id || "Divisi";

  return (
    <>
      <ProtectedHeader contextLabel="Ruang Diskusi" />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        <PageSectionHeader
          title={`Ruang Diskusi ${divisionLabel}`}
          description="Koordinasi internal, diskusikan progres tugas, dan bagikan pembaruan dengan anggota divisi."
          backHref="/dashboard"
        />

        <DivisionDiscussionRoom
          currentUserId={user.id}
          divisionName={divisionLabel}
        />
      </main>
    </>
  );
}
