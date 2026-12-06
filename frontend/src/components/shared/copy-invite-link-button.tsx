"use client";

import React, { useState } from "react";
import { Check, Link2, Loader2 } from "lucide-react";
import { inviteApi } from "@/services/invite-api";
import { toast } from "@/store/toast-store";
import { Button } from "@/components/ui/button";

interface CopyInviteLinkButtonProps {
  label?: string;
  className?: string;
}

export function CopyInviteLinkButton({
  label = "Salin Link Registrasi",
  className = "",
}: CopyInviteLinkButtonProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerateAndCopy = async () => {
    try {
      setLoading(true);
      const invite = await inviteApi.generateInviteLink(7);
      const fullUrl = `${window.location.origin}/register-invite?token=${invite.token}`;

      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success("Link undangan berhasil disalin ke clipboard");

      setTimeout(() => {
        setCopied(false);
      }, 3500);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal membuat tautan undangan registrasi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleGenerateAndCopy}
      disabled={loading}
      className={`gap-2 font-heading uppercase text-xs tracking-wider ${className}`}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : copied ? (
        <Check className="h-3.5 w-3.5 text-palette-olive" />
      ) : (
        <Link2 className="h-3.5 w-3.5" />
      )}
      <span>{copied ? "Link Disalin!" : label}</span>
    </Button>
  );
}
