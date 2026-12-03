import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 44, className }: BrandLogoProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl bg-palette-olive shadow-sm flex items-center justify-center p-1",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/icon.png"
        alt="Kanban Management"
        width={size}
        height={size}
        className="h-full w-full object-contain"
        priority
      />
    </div>
  );
}
