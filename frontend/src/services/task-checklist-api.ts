import { apiFetch } from "@/lib/api-client";
import { mapTaskFromBackend } from "@/services/mappers/task-mapper";
import type { Task } from "@/types/task";

export const taskChecklistApi = {
  async addItem(
    taskId: string,
    payload: { title: string; assigneeId?: string | null }
  ): Promise<Task> {
    const rawData = await apiFetch<unknown>(`/api/tasks/${taskId}/checklists`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapTaskFromBackend(rawData);
  },

  async toggleItem(
    taskId: string,
    itemId: string,
    isCompleted: boolean
  ): Promise<Task> {
    const rawData = await apiFetch<unknown>(
      `/api/tasks/${taskId}/checklists/${itemId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ isCompleted }),
      }
    );
    return mapTaskFromBackend(rawData);
  },

  async deleteItem(taskId: string, itemId: string): Promise<Task> {
    const rawData = await apiFetch<unknown>(
      `/api/tasks/${taskId}/checklists/${itemId}`,
      {
        method: "DELETE",
      }
    );
    return mapTaskFromBackend(rawData);
  },
};
