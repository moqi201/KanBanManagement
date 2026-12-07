"use client";

import React from "react";

interface LoginDemoQuickFillProps {
  onSelectEmail: (email: string) => void;
}

const DEMO_ACCOUNTS = [
  {
    email: "admin.marketing@kanban.com",
    role: "Admin Marketing",
    name: "Sarah Jenkins",
    className:
      "border-palette-sage/30 bg-palette-sage/10 text-palette-brown hover:bg-palette-sage/20",
  },
  {
    email: "member.marketing@kanban.com",
    role: "Member Marketing",
    name: "Rian Pratama",
    className:
      "border-border bg-card text-palette-brown hover:bg-palette-cream/50",
  },
  {
    email: "admin.it@kanban.com",
    role: "Admin IT",
    name: "Alex Wibowo",
    className:
      "border-palette-olive/30 bg-palette-olive/10 text-palette-olive hover:bg-palette-olive/20",
  },
  {
    email: "member.it@kanban.com",
    role: "Member IT",
    name: "Dimas Setiawan",
    className:
      "border-border bg-card text-palette-olive hover:bg-palette-cream/50",
  },
];

/**
 * Optional QA demo account quick-fill grid for local development testing.
 */
export function LoginDemoQuickFill({ onSelectEmail }: LoginDemoQuickFillProps) {
  return (
    <div className="pt-4 border-t border-border space-y-2.5">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-heading uppercase tracking-wider font-semibold text-palette-brown">
          Akun Demo Uji Coba:
        </span>
        <span className="text-[11px]">Pass: password123</span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => onSelectEmail(account.email)}
            className={`rounded-lg border p-2 text-left transition ${account.className}`}
          >
            <p className="font-semibold">{account.role}</p>
            <p className="text-[10px] text-muted-foreground">{account.name}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
