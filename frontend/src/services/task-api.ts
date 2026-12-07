import { apiFetch, extractList } from "@/lib/api-client";
import {
  buildMemberNameMap,
  mapTaskFromBackend,
} from "@/services/mappers/task-mapper";
import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  UpdateTaskInput,
} from "@/types/task";

export { taskChecklistApi } from "@/services/task-checklist-api";

export const taskApi = {
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    const query = new URLSearchParams();
    if (filters?.status) query.set("status", filters.status);
    if (filters?.priority) query.set("priority", filters.priority);
    if (filters?.search) query.set("q", filters.search);
    if (filters?.assigneeId) query.set("assigneeId", filters.assigneeId);

    const qs = query.toString();
    const [rawData, memberNameMap] = await Promise.all([
      apiFetch<unknown>(`/api/tasks${qs ? `?${qs}` : ""}`),
      buildMemberNameMap(),
    ]);
    const list = extractList<unknown>(rawData, ["tasks", "items", "rows", "list"]);
    return list.map((item) => mapTaskFromBackend(item, memberNameMap));
  },

  async getTaskById(id: string): Promise<Task> {
    const [rawData, memberNameMap] = await Promise.all([
      apiFetch<unknown>(`/api/tasks/${id}`),
      buildMemberNameMap(),
    ]);
    return mapTaskFromBackend(rawData, memberNameMap);
  },

  async createTask(input: CreateTaskInput): Promise<Task> {
    const assigneeIds = input.assigneeIds
      ? input.assigneeIds
      : input.assigned_to
      ? [input.assigned_to]
      : [];

    const payload: Record<string, unknown> = {
      title: input.title,
      description: input.description || "",
      status: input.status || "todo",
      priority: input.priority || "medium",
      dueDate: input.due_date || null,
      assigneeIds,
    };

    if (input.checklists && input.checklists.length > 0) {
      payload.checklists = input.checklists;
    }

    const rawData = await apiFetch<unknown>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const memberNameMap = await buildMemberNameMap();
    return mapTaskFromBackend(rawData, memberNameMap);
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
    const payload: Record<string, unknown> = {};
    if (input.title !== undefined) payload.title = input.title;
    if (input.description !== undefined) payload.description = input.description;
    if (input.status !== undefined) payload.status = input.status;
    if (input.priority !== undefined) payload.priority = input.priority;
    if (input.due_date !== undefined) payload.dueDate = input.due_date || null;

    if (input.assigneeIds !== undefined) {
      payload.assigneeIds = input.assigneeIds;
    } else if (input.assigned_to !== undefined) {
      payload.assigneeIds = input.assigned_to ? [input.assigned_to] : [];
    }

    const rawData = await apiFetch<unknown>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    const memberNameMap = await buildMemberNameMap();
    return mapTaskFromBackend(rawData, memberNameMap);
  },

  async getTasksByDateRange(from: string, to: string): Promise<Task[]> {
    const query = new URLSearchParams({ from, to });
    const rawData = await apiFetch<unknown>(`/api/tasks?${query.toString()}`);
    const list = extractList<unknown>(rawData, ["tasks", "items", "rows", "list"]);
    return list.map((item) => mapTaskFromBackend(item));
  },

  async rescheduleTask(id: string, dueDate: string | null): Promise<Task> {
    const rawData = await apiFetch<unknown>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ dueDate }),
    });
    return mapTaskFromBackend(rawData);
  },

  async deleteTask(id: string): Promise<void> {
    await apiFetch<null>(`/api/tasks/${id}`, {
      method: "DELETE",
    });
  },
};
