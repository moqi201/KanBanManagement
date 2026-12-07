import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageSectionHeaderProps {
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
}

export function PageSectionHeader({
  title,
  description,
  backHref,
  backLabel = "Kembali ke Papan Kerja",
  actions,
}: PageSectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-heading text-2xl font-bold uppercase tracking-wider text-palette-brown">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground font-sans mt-0.5">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {actions}
        {backHref && (
          <Button
            asChild
            variant="outline"
            className="gap-2 font-heading uppercase text-xs tracking-wider"
          >
            <Link href={backHref}>
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
