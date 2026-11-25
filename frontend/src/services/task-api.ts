import { ApiResponse } from "@/types/api";
import { CreateTaskInput, Task, TaskFilters, UpdateTaskInput } from "@/types/task";
import { apiFetch } from "@/lib/api-client";

export const taskApi = {
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    const query = new URLSearchParams();
    if (filters?.status) query.set("status", filters.status);
    if (filters?.priority) query.set("priority", filters.priority);
    if (filters?.q) query.set("q", filters.q);
    if (filters?.assigneeId) query.set("assigneeId", filters.assigneeId);

    const qs = query.toString();
    const data = await apiFetch<ApiResponse<{ tasks: Task[]; total: number }>>(
      qs ? `/api/tasks?${qs}` : "/api/tasks"
    );
    if (!data.success) {
      throw new Error(data.message || "Gagal mengambil data task");
    }
    return data.data.tasks;
  },

  async getTaskById(id: string): Promise<Task> {
    const data = await apiFetch<ApiResponse<{ task: Task }>>(`/api/tasks/${id}`);
    if (!data.success) {
      throw new Error(data.message || "Gagal memuat detail task");
    }
    return data.data.task;
  },

  async createTask(input: CreateTaskInput): Promise<Task> {
    const data = await apiFetch<ApiResponse<{ task: Task }>>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (!data.success) {
      throw new Error(data.message || "Gagal membuat task");
    }
    return data.data.task;
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
    const data = await apiFetch<ApiResponse<{ task: Task }>>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    if (!data.success) {
      throw new Error(data.message || "Gagal memperbarui task");
    }
    return data.data.task;
  },

  async deleteTask(id: string): Promise<void> {
    const data = await apiFetch<ApiResponse<null>>(`/api/tasks/${id}`, {
      method: "DELETE",
    });
    if (!data.success) {
      throw new Error(data.message || "Gagal menghapus task");
    }
  },
};
