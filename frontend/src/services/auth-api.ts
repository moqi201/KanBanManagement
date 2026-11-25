import { ApiResponse } from "@/types/api";
import { LoginInput, User } from "@/types/auth";
import { apiFetch } from "@/lib/api-client";

export const authApi = {
  async login(input: LoginInput): Promise<{ message: string; user: User }> {
    const data = await apiFetch<ApiResponse<{ user: User }>>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });

    if (!data.success) {
      throw new Error(data.message || "Gagal masuk ke akun");
    }
    return { message: data.message, user: data.data.user };
  },

  async logout(): Promise<void> {
    await apiFetch("/api/auth/logout", { method: "POST" });
  },

  async getMe(): Promise<{ user: User }> {
    const data = await apiFetch<ApiResponse<{ user: User }>>("/api/auth/me");
    if (!data.success) {
      throw new Error(data.message || "Sesi tidak valid");
    }
    return { user: data.data.user };
  },
};
