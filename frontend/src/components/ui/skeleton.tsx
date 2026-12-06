import React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse motion-reduce:animate-none rounded-md bg-palette-cream/60",
        className
      )}
      {...props}
    />
  );
}

export function PageSessionSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="min-h-screen bg-background flex flex-col"
    >
      <span className="sr-only">Memeriksa sesi login...</span>

      {/* Topbar Skeleton */}
      <header className="border-b border-border bg-card px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-lg bg-palette-olive/20" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20 bg-palette-sage/20" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="hidden md:block h-9 w-36 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-4 space-y-2"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-12 bg-palette-olive/15" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3].map((col) => (
            <div
              key={col}
              className="rounded-xl border border-border bg-palette-cream/25 p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-6 rounded-full bg-palette-sage/20" />
              </div>
              {[1, 2].map((card) => (
                <div
                  key={card}
                  className="rounded-xl border border-border bg-card p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-16 bg-palette-sage/20" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function KanbanBoardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
    >
      <span className="sr-only">Memuat papan kanban...</span>
      {[1, 2, 3].map((col) => (
        <div
          key={col}
          className="rounded-xl border border-border bg-palette-cream/25 p-3 sm:p-4 space-y-3"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-6 rounded-full bg-palette-sage/20" />
          </div>
          {[1, 2, 3].map((card) => (
            <div
              key={card}
              className="rounded-xl border border-border bg-card p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-14 bg-palette-sage/20" />
                <Skeleton className="h-3 w-12" />
              </div>
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-3 w-2/3" />
              <div className="flex items-center justify-between pt-1">
                <Skeleton className="h-6 w-6 rounded-full bg-palette-olive/15" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function MembersSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-3">
      <span className="sr-only">Memuat daftar anggota...</span>
      {[1, 2, 3, 4].map((row) => (
        <div
          key={row}
          className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full bg-palette-olive/15" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-44" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-16 rounded-md bg-palette-sage/20" />
            <Skeleton className="h-8 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
