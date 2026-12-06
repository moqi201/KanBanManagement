import { apiFetch } from "@/lib/api-client";

export interface GeneratedInvite {
  id: string;
  token: string;
  targetRole: "division_admin" | "member";
  divisionId: string | null;
  inviteUrl: string;
  expiresAt: string;
}

export interface PublicInviteInfo {
  targetRole: "division_admin" | "member";
  expiresAt: string;
  availableDivisions: Array<{
    id: string;
    name: string;
    description: string | null;
  }>;
  lockedDivision: {
    id: string;
    name: string;
    description: string | null;
  } | null;
}

export const inviteApi = {
  async generateInviteLink(expiresInDays = 7): Promise<GeneratedInvite> {
    const res = await apiFetch<{ data?: { invite: GeneratedInvite }; invite?: GeneratedInvite }>(
      "/api/invites",
      {
        method: "POST",
        body: JSON.stringify({ expiresInDays }),
      }
    );
    const invite = res.data?.invite || res.invite;
    if (!invite) {
      throw new Error("Gagal membuat tautan undangan.");
    }
    return invite;
  },

  async revokeInviteLink(inviteId: string): Promise<void> {
    await apiFetch(`/api/invites/${inviteId}/revoke`, {
      method: "PATCH",
    });
  },

  async getPublicInviteInfo(token: string): Promise<PublicInviteInfo> {
    const res = await fetch(`/api/public/invites/${encodeURIComponent(token)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(
        json.message || "Tautan undangan tidak valid atau sudah kedaluwarsa."
      );
    }
    return json.data;
  },

  async registerViaInvite(
    token: string,
    payload: {
      name: string;
      email: string;
      password: string;
      divisionId?: string;
    }
  ) {
    const res = await fetch(
      `/api/public/invites/${encodeURIComponent(token)}/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || "Registrasi gagal. Silakan coba lagi.");
    }
    return json.data;
  },
};
