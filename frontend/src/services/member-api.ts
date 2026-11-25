import { ApiResponse } from "@/types/api";
import { CreateMemberInput, Member, UpdateMemberInput } from "@/types/member";
import { apiFetch } from "@/lib/api-client";

export const memberApi = {
  async getMembers(): Promise<Member[]> {
    const data = await apiFetch<ApiResponse<{ members: Member[]; total: number }>>("/api/members");
    if (!data.success) {
      throw new Error(data.message || "Gagal memuat daftar anggota");
    }
    return data.data.members;
  },

  async addMember(input: CreateMemberInput): Promise<Member> {
    const data = await apiFetch<ApiResponse<{ member: Member }>>("/api/members", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (!data.success) {
      throw new Error(data.message || "Gagal menambahkan anggota");
    }
    return data.data.member;
  },

  async updateMember(id: string, input: UpdateMemberInput): Promise<Member> {
    const data = await apiFetch<ApiResponse<{ member: Member }>>(`/api/members/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    if (!data.success) {
      throw new Error(data.message || "Gagal memperbarui data anggota");
    }
    return data.data.member;
  },

  async updateMemberStatus(id: string, isActive: boolean): Promise<Member> {
    const data = await apiFetch<ApiResponse<{ member: Member }>>(`/api/members/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
    if (!data.success) {
      throw new Error(data.message || "Gagal memperbarui status anggota");
    }
    return data.data.member;
  },
};
