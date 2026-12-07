import { apiFetch, extractList } from "@/lib/api-client";
import { Role } from "@/types/auth";
import { CreateMemberInput, Member } from "@/types/member";

function mapMemberFromBackend(raw: unknown): Member {
  const m = (raw || {}) as Record<string, unknown>;
  const isActive =
    m.isActive !== undefined
      ? Boolean(m.isActive)
      : m.is_active !== undefined
      ? Boolean(m.is_active)
      : m.status !== "inactive";

  const rawRole = String(m.role || "member");
  const mappedRole: Role =
    rawRole === "division_admin" ? "admin" : (rawRole as Role);

  return {
    id: String(m.id || ""),
    name: String(m.name || ""),
    email: String(m.email || ""),
    role: mappedRole,
    status: isActive ? "active" : "inactive",
    division_id: String(m.divisionId || m.division_id || ""),
    created_at: String(m.createdAt || m.created_at || ""),
  };
}

export const memberApi = {
  async getMembers(): Promise<Member[]> {
    try {
      const rawData = await apiFetch<unknown>("/api/teammates");
      const list = extractList<unknown>(rawData, [
        "members",
        "users",
        "items",
        "rows",
        "list",
      ]);
      return list
        .map(mapMemberFromBackend)
        .filter((m) => Boolean(m.id) && m.status === "active");
    } catch {
      // Fallback ke /api/members jika backend lokal belum memiliki endpoint /api/teammates
      const rawData = await apiFetch<unknown>("/api/members");
      const list = extractList<unknown>(rawData, [
        "members",
        "users",
        "items",
        "rows",
        "list",
      ]);
      return list
        .map(mapMemberFromBackend)
        .filter((m) => Boolean(m.id) && m.status === "active");
    }
  },

  async addMember(input: CreateMemberInput): Promise<Member> {
    const payload = {
      name: input.name,
      email: input.email,
      password: input.password || "MemberDefault123!",
    };

    const rawData = await apiFetch<unknown>("/api/members", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapMemberFromBackend(rawData);
  },

  async updateMember(id: string, input: Partial<Member>): Promise<Member> {
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.name = input.name;

    const rawData = await apiFetch<unknown>(`/api/members/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return mapMemberFromBackend(rawData);
  },

  async updateMemberStatus(
    id: string,
    status: "active" | "inactive"
  ): Promise<void> {
    await apiFetch<unknown>(`/api/members/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: status === "active" }),
    });
  },
};