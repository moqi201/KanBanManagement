"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, LogOut, Menu, Users } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProtectedHeaderProps {
  contextLabel?: string;
  activeTasksCount?: number;
  showMembersLink?: boolean;
  onOpenMobileMenu?: () => void;
}

export function ProtectedHeader({
  contextLabel,
  activeTasksCount,
  showMembersLink = false,
  onOpenMobileMenu,
}: ProtectedHeaderProps) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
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

  if (!user) return null;

  const isPlatformAdmin = user.role === "platform_admin";
  const divisionLabel = user.division_name || user.division_id || "Divisi";
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "KM";

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="border-b border-border bg-card px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Left Brand & Division Info */}
        <div className="flex items-center gap-3">
          <BrandLogo size={44} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-lg font-bold uppercase tracking-wide text-palette-brown">
                {isPlatformAdmin ? "Platform Console" : "Kanban Board"}
              </h1>
              {!isPlatformAdmin && (
                <Badge
                  variant={
                    user.division_id === "div-marketing" ? "marketing" : "it"
                  }
                >
                  {divisionLabel}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground capitalize font-sans">
              {isPlatformAdmin ? "Platform Admin" : `${user.role} Divisi`}
            </p>
          </div>
        </div>

        {/* Center Date & Context Pill */}
        <div className="hidden nav:flex items-center gap-2.5 rounded-full border border-border bg-palette-cream/35 px-4 py-1 text-xs text-muted-foreground font-sans">
          <div className="flex items-center gap-1.5 text-palette-brown">
            <Calendar className="h-3.5 w-3.5 text-palette-brown" />
            <time className="font-medium">{currentDate}</time>
          </div>
          {!isPlatformAdmin && typeof activeTasksCount === "number" && (
            <>
              <span className="text-border">•</span>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-palette-olive" />
                <span className="font-heading font-bold uppercase tracking-wider text-palette-olive">
                  {activeTasksCount}
                </span>
                <span>Tugas Berjalan</span>
              </div>
            </>
          )}
          {!isPlatformAdmin && contextLabel && (
            <>
              <span className="text-border">•</span>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-palette-olive" />
                <span className="font-heading font-bold uppercase tracking-wider text-palette-olive">
                  {contextLabel}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Right Profile & Actions */}
        <div
          className={`${
            onOpenMobileMenu ? "hidden nav:flex" : "flex"
          } items-center gap-2.5`}
        >
          {showMembersLink && user.role === "admin" && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs font-heading uppercase tracking-wider"
            >
              <Link href="/members">
                <Users className="h-3.5 w-3.5" />
                Kelola Anggota
              </Link>
            </Button>
          )}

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
                {isPlatformAdmin
                  ? "Platform Admin"
                  : `${user.role} • ${divisionLabel}`}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="h-8 gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            title="Keluar dari akun"
            aria-label="Keluar dari akun"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </Button>
        </div>

        {/* Mobile Hamburger */}
        {onOpenMobileMenu && (
          <div className="flex nav:hidden items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenMobileMenu}
              className="h-9 px-3 gap-1.5 text-xs font-heading uppercase tracking-wider border-border bg-card shadow-sm hover:bg-palette-cream/40"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-4 w-4 text-palette-brown" />
              <span className="text-palette-brown font-bold">Menu</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
