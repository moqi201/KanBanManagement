import { apiFetch, extractList } from "@/lib/api-client";

export interface Division {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateDivisionInput {
  name: string;
  slug: string;
}

export interface CreateDivisionAdminInput {
  name: string;
  email: string;
  password: string;
}

function mapDivisionFromBackend(raw: unknown): Division {
  const d = (raw || {}) as Record<string, unknown>;
  const isActive =
    d.isActive !== undefined
      ? Boolean(d.isActive)
      : d.is_active !== undefined
      ? Boolean(d.is_active)
      : true;

  return {
    id: String(d.id || ""),
    name: String(d.name || ""),
    slug: String(d.slug || ""),
    isActive,
    createdAt: String(d.createdAt || d.created_at || ""),
  };
}

export const divisionApi = {
  async getDivisions(): Promise<Division[]> {
    const rawData = await apiFetch<unknown>("/api/divisions");
    const list = extractList<unknown>(rawData, ["divisions", "items", "rows", "list"]);
    return list.map(mapDivisionFromBackend);
  },

  async createDivision(input: CreateDivisionInput): Promise<Division> {
    const rawData = await apiFetch<unknown>("/api/divisions", {
      method: "POST",
      body: JSON.stringify({
        name: input.name.trim(),
        slug: input.slug.trim().toLowerCase(),
      }),
    });
    return mapDivisionFromBackend(rawData);
  },

  async updateDivisionStatus(id: string, isActive: boolean): Promise<Division> {
    const rawData = await apiFetch<unknown>(`/api/divisions/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
    return mapDivisionFromBackend(rawData);
  },

  async getDivisionAdmins(
    divisionId: string
  ): Promise<Array<{ id: string; name: string; email: string; isActive: boolean }>> {
    const rawData = await apiFetch<unknown>(`/api/divisions/${divisionId}`);
    const obj = (rawData || {}) as Record<string, unknown>;
    const divObj = (obj.division || obj) as Record<string, unknown>;
    const adminsRaw = Array.isArray(divObj.admins)
      ? divObj.admins
      : Array.isArray(obj.admins)
      ? obj.admins
      : [];

    return adminsRaw.map((item) => {
      const a = (item || {}) as Record<string, unknown>;
      return {
        id: String(a.id || ""),
        name: String(a.name || "Admin"),
        email: String(a.email || ""),
        isActive: typeof a.isActive === "boolean" ? a.isActive : Boolean(a.is_active ?? true),
      };
    });
  },

  async createDivisionAdmin(
    divisionId: string,
    input: CreateDivisionAdminInput
  ): Promise<unknown> {
    return apiFetch<unknown>(`/api/divisions/${divisionId}/admins`, {
      method: "POST",
      body: JSON.stringify({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    });
  },
};