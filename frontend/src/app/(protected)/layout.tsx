"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { AppFooter } from "@/components/layout/app-footer";
import { PageSessionSkeleton } from "@/components/ui/skeleton";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isAuthenticated, isCheckingSession } = useAuthStore();

  useEffect(() => {
    if (!isCheckingSession && !isAuthenticated) {
      router.push("/login");
    }
  }, [isCheckingSession, isAuthenticated, router]);

  if (isCheckingSession) {
    return <PageSessionSkeleton />;
  }

  if (!user) {
    return null;
  }

  const isPlatformAdmin = user.role === "platform_admin";
  const divisionName = isPlatformAdmin
    ? "Platform Organization"
    : user.division_name || user.division_id;

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <div className="flex-1">{children}</div>
      <AppFooter divisionName={divisionName} />
    </div>
  );
}
