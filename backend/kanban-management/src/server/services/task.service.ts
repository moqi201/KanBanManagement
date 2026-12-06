import { randomUUID } from "node:crypto";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  like,
  lte,
  or,
} from "drizzle-orm";
import type { ContentfulStatusCode } from "hono/utils/http-status";

import { db } from "../../db";
import {
  divisions,
  taskAssignees,
  taskChecklists,
  tasks,
  users,
} from "../../db/schema";

import type { AuthenticatedUser } from "../types";

import type {
  CalendarTaskQueryInput,
  CreateChecklistItemInput,
  CreateTaskInput,
  TaskQueryInput,
  UpdateChecklistItemInput,
  UpdateTaskInput,
} from "../validators/task.schema";

export class TaskServiceError extends Error {
  status: ContentfulStatusCode;

  constructor(message: string, status: ContentfulStatusCode) {
    super(message);
    this.name = "TaskServiceError";
    this.status = status;
  }
}

function getDivisionId(user: AuthenticatedUser): string {
  if (!user.divisionId) {
    throw new TaskServiceError("Akun ini tidak memiliki divisi.", 403);
  }
  return user.divisionId;
}

async function ensureActiveDivision(divisionId: string) {
  const [division] = await db
    .select({ id: divisions.id, isActive: divisions.isActive })
    .from(divisions)
    .where(eq(divisions.id, divisionId))
    .limit(1);

  if (!division || !division.isActive) {
    throw new TaskServiceError(
      "Divisi tidak ditemukan atau sedang nonaktif.",
      403
    );
  }
}

async function getTaskAssignees(taskIds: string[], divisionId: string) {
  const result = new Map<
    string,
    Array<{
      id: string;
      name: string;
      email: string;
      role: "platform_admin" | "division_admin" | "member";
      assignedAt: Date;
    }>
  >();

  if (taskIds.length === 0) return result;

  const rows = await db
    .select({
      taskId: taskAssignees.taskId,
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      assignedAt: taskAssignees.assignedAt,
    })
    .from(taskAssignees)
    .innerJoin(users, eq(taskAssignees.userId, users.id))
    .where(
      and(
        eq(taskAssignees.divisionId, divisionId),
        inArray(taskAssignees.taskId, taskIds)
      )
    )
    .orderBy(asc(users.name));

  for (const row of rows) {
    const current = result.get(row.taskId) ?? [];
    current.push({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      assignedAt: row.assignedAt,
    });
    result.set(row.taskId, current);
  }

  return result;
}

async function getTaskChecklistsMap(taskIds: string[], divisionId: string) {
  const result = new Map<
    string,
    Array<{
      id: string;
      title: string;
      isCompleted: boolean;
      position: number;
      assigneeId: string | null;
      assignee: { id: string; name: string } | null;
      completedAt: Date | null;
    }>
  >();

  if (taskIds.length === 0) return result;

  const rows = await db
    .select({
      id: taskChecklists.id,
      taskId: taskChecklists.taskId,
      title: taskChecklists.title,
      isCompleted: taskChecklists.isCompleted,
      position: taskChecklists.position,
      assigneeId: taskChecklists.assigneeId,
      assigneeName: users.name,
      completedAt: taskChecklists.completedAt,
    })
    .from(taskChecklists)
    .leftJoin(users, eq(taskChecklists.assigneeId, users.id))
    .where(
      and(
        eq(taskChecklists.divisionId, divisionId),
        inArray(taskChecklists.taskId, taskIds)
      )
    )
    .orderBy(asc(taskChecklists.position), asc(taskChecklists.createdAt));

  for (const row of rows) {
    const current = result.get(row.taskId) ?? [];
    current.push({
      id: row.id,
      title: row.title,
      isCompleted: row.isCompleted,
      position: row.position,
      assigneeId: row.assigneeId,
      assignee:
        row.assigneeId && row.assigneeName
          ? { id: row.assigneeId, name: row.assigneeName }
          : null,
      completedAt: row.completedAt,
    });
    result.set(row.taskId, current);
  }

  return result;
}

function attachTaskRelations<T extends { id: string }>(
  taskList: T[],
  assigneeMap: Awaited<ReturnType<typeof getTaskAssignees>>,
  checklistMap: Awaited<ReturnType<typeof getTaskChecklistsMap>>
) {
  return taskList.map((task) => {
    const checklists = checklistMap.get(task.id) ?? [];
    const completed = checklists.filter((c) => c.isCompleted).length;
    return {
      ...task,
      assignees: assigneeMap.get(task.id) ?? [],
      checklists,
      checklistSummary: {
        total: checklists.length,
        completed,
      },
    };
  });
}

async function getScopedTask(taskId: string, divisionId: string) {
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)))
    .limit(1);

  if (!task) {
    throw new TaskServiceError("Task tidak ditemukan.", 404);
  }

  return task;
}

type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function ensureMemberCanEditTask(
  tx: DbTransaction,
  user: AuthenticatedUser,
  task: { id: string; createdBy: string },
  divisionId: string,
  errorMessage: string
) {
  if (user.role !== "member" || task.createdBy === user.id) {
    return;
  }

  const [assignment] = await tx
    .select({ taskId: taskAssignees.taskId })
    .from(taskAssignees)
    .where(
      and(
        eq(taskAssignees.taskId, task.id),
        eq(taskAssignees.userId, user.id),
        eq(taskAssignees.divisionId, divisionId)
      )
    )
    .limit(1);

  if (!assignment) {
    throw new TaskServiceError(errorMessage, 403);
  }
}

export async function getAllTasks(
  user: AuthenticatedUser,
  filters: TaskQueryInput
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  const conditions = [eq(tasks.divisionId, divisionId)];

  if (filters.q) {
    const escapedQuery = filters.q.replace(/[\\%_]/g, "\\$&");
    conditions.push(like(tasks.title, `%${escapedQuery}%`));
  }

  if (filters.status) conditions.push(eq(tasks.status, filters.status));
  if (filters.priority) conditions.push(eq(tasks.priority, filters.priority));

  if (filters.assigneeId) {
    const assignedTaskIds = db
      .select({ taskId: taskAssignees.taskId })
      .from(taskAssignees)
      .where(
        and(
          eq(taskAssignees.userId, filters.assigneeId),
          eq(taskAssignees.divisionId, divisionId)
        )
      );
    conditions.push(inArray(tasks.id, assignedTaskIds));
  }

  if (filters.unscheduled === "true") {
    conditions.push(and(isNull(tasks.startDate), isNull(tasks.dueDate))!);
  } else {
    const dateConditions = [];
    if (filters.from) dateConditions.push(gte(tasks.dueDate, filters.from));
    if (filters.to) dateConditions.push(lte(tasks.dueDate, filters.to));

    if (filters.unscheduled === "false") {
      conditions.push(
        dateConditions.length > 0
          ? and(...dateConditions)!
          : or(isNotNull(tasks.startDate), isNotNull(tasks.dueDate))!
      );
    } else if (dateConditions.length > 0) {
      conditions.push(or(and(...dateConditions), isNull(tasks.dueDate))!);
    }
  }

  const taskRows = await db
    .select()
    .from(tasks)
    .where(and(...conditions))
    .orderBy(desc(tasks.createdAt), desc(tasks.id));

  const taskIds = taskRows.map((t) => t.id);
  const [assigneeMap, checklistMap] = await Promise.all([
    getTaskAssignees(taskIds, divisionId),
    getTaskChecklistsMap(taskIds, divisionId),
  ]);

  return attachTaskRelations(taskRows, assigneeMap, checklistMap);
}

export async function getCalendarTasks(
  user: AuthenticatedUser,
  query: CalendarTaskQueryInput
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  const baseConditions = [eq(tasks.divisionId, divisionId)];
  if (query.status) baseConditions.push(eq(tasks.status, query.status));
  if (query.priority) baseConditions.push(eq(tasks.priority, query.priority));

  if (query.assigneeId) {
    const assignedTaskIds = db
      .select({ taskId: taskAssignees.taskId })
      .from(taskAssignees)
      .where(
        and(
          eq(taskAssignees.userId, query.assigneeId),
          eq(taskAssignees.divisionId, divisionId)
        )
      );
    baseConditions.push(inArray(tasks.id, assignedTaskIds));
  }

  const scheduledRows = await db
    .select()
    .from(tasks)
    .where(
      and(
        ...baseConditions,
        or(
          and(
            isNotNull(tasks.startDate),
            isNotNull(tasks.dueDate),
            lte(tasks.startDate, query.to),
            gte(tasks.dueDate, query.from)
          ),
          and(
            isNull(tasks.startDate),
            isNotNull(tasks.dueDate),
            gte(tasks.dueDate, query.from),
            lte(tasks.dueDate, query.to)
          ),
          and(
            isNotNull(tasks.startDate),
            isNull(tasks.dueDate),
            gte(tasks.startDate, query.from),
            lte(tasks.startDate, query.to)
          )
        )!
      )
    )
    .orderBy(asc(tasks.startDate), asc(tasks.dueDate), desc(tasks.createdAt));

  const unscheduledRows = await db
    .select()
    .from(tasks)
    .where(
      and(...baseConditions, isNull(tasks.startDate), isNull(tasks.dueDate))
    )
    .orderBy(desc(tasks.createdAt), desc(tasks.id));

  const allTaskIds = [
    ...scheduledRows.map((t) => t.id),
    ...unscheduledRows.map((t) => t.id),
  ];
  const [assigneeMap, checklistMap] = await Promise.all([
    getTaskAssignees(allTaskIds, divisionId),
    getTaskChecklistsMap(allTaskIds, divisionId),
  ]);

  return {
    scheduledTasks: attachTaskRelations(
      scheduledRows,
      assigneeMap,
      checklistMap
    ),
    unscheduledTasks: attachTaskRelations(
      unscheduledRows,
      assigneeMap,
      checklistMap
    ),
  };
}

export async function getTaskById(user: AuthenticatedUser, taskId: string) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  const task = await getScopedTask(taskId, divisionId);
  const [assigneeMap, checklistMap] = await Promise.all([
    getTaskAssignees([taskId], divisionId),
    getTaskChecklistsMap([taskId], divisionId),
  ]);

  return attachTaskRelations([task], assigneeMap, checklistMap)[0];
}

export async function createTask(
  user: AuthenticatedUser,
  input: CreateTaskInput
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  const id = randomUUID();
  const checklists = input.checklists ?? [];

  // Gabungkan assigneeIds manual + assigneeId dari tiap item checklist
  const checklistAssigneeIds = checklists
    .map((c) => c.assigneeId)
    .filter((uid): uid is string => Boolean(uid));
  const mergedAssigneeIds = Array.from(
    new Set([...(input.assigneeIds ?? []), ...checklistAssigneeIds])
  );

  await db.transaction(async (tx) => {
    if (mergedAssigneeIds.length > 0) {
      const activeUsers = await tx
        .select({ id: users.id })
        .from(users)
        .where(
          and(
            eq(users.divisionId, divisionId),
            eq(users.isActive, true),
            inArray(users.id, mergedAssigneeIds)
          )
        );

      if (activeUsers.length !== mergedAssigneeIds.length) {
        throw new TaskServiceError(
          "Semua anggota kolaborasi harus user aktif dari divisi yang sama.",
          400
        );
      }
    }

    // Jika ada checklist yang belum terceklis, status awal tidak boleh langsung "done"
    if (
      input.status === "done" &&
      checklists.some((item) => !item.isCompleted)
    ) {
      throw new TaskServiceError(
        "Semua bagian tugas kolaborasi harus diceklis sebelum tugas diselesaikan.",
        400
      );
    }

    await tx.insert(tasks).values({
      id,
      divisionId,
      createdBy: user.id,
      title: input.title,
      description: input.description ?? null,
      startDate: input.startDate ?? null,
      status: input.status ?? "todo",
      priority: input.priority ?? "medium",
      dueDate: input.dueDate ?? null,
    });

    if (mergedAssigneeIds.length > 0) {
      await tx.insert(taskAssignees).values(
        mergedAssigneeIds.map((userId) => ({
          taskId: id,
          userId,
          divisionId,
        }))
      );
    }

    if (checklists.length > 0) {
      await tx.insert(taskChecklists).values(
        checklists.map((item, idx) => ({
          id: randomUUID(),
          taskId: id,
          divisionId,
          assigneeId: item.assigneeId ?? null,
          title: item.title,
          isCompleted: item.isCompleted ?? false,
          position: idx,
          completedBy: item.isCompleted ? user.id : null,
          completedAt: item.isCompleted ? new Date() : null,
        }))
      );
    }
  });

  return getTaskById(user, id);
}

export async function updateTask(
  user: AuthenticatedUser,
  taskId: string,
  input: UpdateTaskInput
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  await db.transaction(async (tx) => {
    const [task] = await tx
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)))
      .limit(1);

    if (!task) {
      throw new TaskServiceError("Task tidak ditemukan.", 404);
    }

    const nextStartDate =
      input.startDate !== undefined ? input.startDate : task.startDate;
    const nextDueDate =
      input.dueDate !== undefined ? input.dueDate : task.dueDate;

    if (nextStartDate && nextDueDate && nextStartDate > nextDueDate) {
      throw new TaskServiceError(
        "Tanggal mulai tidak boleh melewati tenggat waktu.",
        400
      );
    }

    await ensureMemberCanEditTask(
      tx,
      user,
      task,
      divisionId,
      "Anda hanya dapat mengedit task yang dibuat sendiri atau ditugaskan kepada Anda."
    );

    // Validasi: jika status diubah ke "done", pastikan semua checklist sudah terceklis
    if (input.status === "done") {
      if (input.checklists !== undefined) {
        if (input.checklists.some((c) => !c.isCompleted)) {
          throw new TaskServiceError(
            "Semua bagian tugas kolaborasi harus diceklis sebelum tugas diselesaikan.",
            400
          );
        }
      } else {
        const uncompleted = await tx
          .select({ id: taskChecklists.id })
          .from(taskChecklists)
          .where(
            and(
              eq(taskChecklists.taskId, taskId),
              eq(taskChecklists.divisionId, divisionId),
              eq(taskChecklists.isCompleted, false)
            )
          )
          .limit(1);

        if (uncompleted.length > 0) {
          throw new TaskServiceError(
            "Semua bagian tugas kolaborasi harus diceklis sebelum tugas diselesaikan.",
            400
          );
        }
      }
    }

    const updates: {
      title?: string;
      description?: string | null;
      startDate?: string | null;
      status?: "todo" | "in_progress" | "done";
      priority?: "low" | "medium" | "high";
      dueDate?: string | null;
      updatedAt: Date;
    } = {
      updatedAt: new Date(),
    };

    if (input.title !== undefined) updates.title = input.title;
    if (input.description !== undefined) updates.description = input.description;
    if (input.startDate !== undefined) updates.startDate = input.startDate;
    if (input.status !== undefined) updates.status = input.status;
    if (input.priority !== undefined) updates.priority = input.priority;
    if (input.dueDate !== undefined) updates.dueDate = input.dueDate;

    await tx
      .update(tasks)
      .set(updates)
      .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)));

    // Update daftar checklist jika dikirim
    if (input.checklists !== undefined) {
      await tx
        .delete(taskChecklists)
        .where(
          and(
            eq(taskChecklists.taskId, taskId),
            eq(taskChecklists.divisionId, divisionId)
          )
        );

      if (input.checklists.length > 0) {
        await tx.insert(taskChecklists).values(
          input.checklists.map((item, idx) => ({
            id: item.id ?? randomUUID(),
            taskId,
            divisionId,
            assigneeId: item.assigneeId ?? null,
            title: item.title,
            isCompleted: item.isCompleted ?? false,
            position: idx,
            completedBy: item.isCompleted ? user.id : null,
            completedAt: item.isCompleted ? new Date() : null,
          }))
        );
      }
    }

    // Sinkronisasi task_assignees jika assigneeIds atau checklists berubah
    if (input.assigneeIds !== undefined || input.checklists !== undefined) {
      const currentAssignees =
        input.assigneeIds ??
        (
          await tx
            .select({ userId: taskAssignees.userId })
            .from(taskAssignees)
            .where(
              and(
                eq(taskAssignees.taskId, taskId),
                eq(taskAssignees.divisionId, divisionId)
              )
            )
        ).map((r) => r.userId);

      const checklistAssignees = (input.checklists ?? [])
        .map((c) => c.assigneeId)
        .filter((uid): uid is string => Boolean(uid));

      const mergedAssigneeIds = Array.from(
        new Set([...currentAssignees, ...checklistAssignees])
      );

      if (mergedAssigneeIds.length > 0) {
        const activeUsers = await tx
          .select({ id: users.id })
          .from(users)
          .where(
            and(
              eq(users.divisionId, divisionId),
              eq(users.isActive, true),
              inArray(users.id, mergedAssigneeIds)
            )
          );

        if (activeUsers.length !== mergedAssigneeIds.length) {
          throw new TaskServiceError(
            "Semua assignee harus merupakan user aktif dari divisi yang sama.",
            400
          );
        }
      }

      await tx
        .delete(taskAssignees)
        .where(
          and(
            eq(taskAssignees.taskId, taskId),
            eq(taskAssignees.divisionId, divisionId)
          )
        );

      if (mergedAssigneeIds.length > 0) {
        await tx.insert(taskAssignees).values(
          mergedAssigneeIds.map((userId) => ({
            taskId,
            userId,
            divisionId,
          }))
        );
      }
    }
  });

  return getTaskById(user, taskId);
}

export async function addTaskChecklistItem(
  user: AuthenticatedUser,
  taskId: string,
  input: CreateChecklistItemInput
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  await db.transaction(async (tx) => {
    const [task] = await tx
      .select({ id: tasks.id, createdBy: tasks.createdBy })
      .from(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)))
      .limit(1);

    if (!task) {
      throw new TaskServiceError("Task tidak ditemukan.", 404);
    }

    await ensureMemberCanEditTask(
      tx,
      user,
      task,
      divisionId,
      "Anda hanya dapat menambahkan checklist pada task yang dibuat sendiri atau ditugaskan kepada Anda."
    );

    if (input.assigneeId) {
      const [assignee] = await tx
        .select({ id: users.id })
        .from(users)
        .where(
          and(
            eq(users.id, input.assigneeId),
            eq(users.divisionId, divisionId),
            eq(users.isActive, true)
          )
        )
        .limit(1);

      if (!assignee) {
        throw new TaskServiceError(
          "Member penanggung jawab harus aktif di divisi yang sama.",
          400
        );
      }

      // Otomatis tambahkan member ke task_assignees agar muncul di papan tugasnya
      const [existingAssignee] = await tx
        .select({ userId: taskAssignees.userId })
        .from(taskAssignees)
        .where(
          and(
            eq(taskAssignees.taskId, taskId),
            eq(taskAssignees.userId, input.assigneeId),
            eq(taskAssignees.divisionId, divisionId)
          )
        )
        .limit(1);

      if (!existingAssignee) {
        await tx.insert(taskAssignees).values({
          taskId,
          userId: input.assigneeId,
          divisionId,
        });
      }
    }

    const existingItems = await tx
      .select({ position: taskChecklists.position })
      .from(taskChecklists)
      .where(
        and(
          eq(taskChecklists.taskId, taskId),
          eq(taskChecklists.divisionId, divisionId)
        )
      )
      .orderBy(desc(taskChecklists.position))
      .limit(1);

    const nextPosition =
      existingItems.length > 0 ? existingItems[0].position + 1 : 0;

    await tx.insert(taskChecklists).values({
      id: randomUUID(),
      taskId,
      divisionId,
      assigneeId: input.assigneeId ?? null,
      title: input.title,
      isCompleted: false,
      position: nextPosition,
    });
  });

  return getTaskById(user, taskId);
}

export async function updateTaskChecklistItem(
  user: AuthenticatedUser,
  taskId: string,
  itemId: string,
  input: UpdateChecklistItemInput
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  await db.transaction(async (tx) => {
    const [task] = await tx
      .select({ id: tasks.id, createdBy: tasks.createdBy })
      .from(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)))
      .limit(1);

    if (!task) {
      throw new TaskServiceError("Task tidak ditemukan.", 404);
    }

    const [item] = await tx
      .select()
      .from(taskChecklists)
      .where(
        and(
          eq(taskChecklists.id, itemId),
          eq(taskChecklists.taskId, taskId),
          eq(taskChecklists.divisionId, divisionId)
        )
      )
      .limit(1);

    if (!item) {
      throw new TaskServiceError("Item checklist tidak ditemukan.", 404);
    }

    // Izin ceklis: division_admin, pembuat task, atau member yang ditugaskan pada item ini
    const canModify =
      user.role !== "member" ||
      task.createdBy === user.id ||
      item.assigneeId === user.id;

    if (!canModify) {
      throw new TaskServiceError(
        "Anda hanya dapat menceklis bagian tugas yang menjadi tanggung jawab Anda.",
        403
      );
    }

    const nextCompleted =
      input.isCompleted !== undefined ? input.isCompleted : !item.isCompleted;

    await tx
      .update(taskChecklists)
      .set({
        isCompleted: nextCompleted,
        title: input.title !== undefined ? input.title : item.title,
        assigneeId:
          input.assigneeId !== undefined ? input.assigneeId : item.assigneeId,
        completedBy: nextCompleted ? user.id : null,
        completedAt: nextCompleted ? new Date() : null,
      })
      .where(
        and(
          eq(taskChecklists.id, itemId),
          eq(taskChecklists.taskId, taskId),
          eq(taskChecklists.divisionId, divisionId)
        )
      );
  });

  return getTaskById(user, taskId);
}

export async function deleteTaskChecklistItem(
  user: AuthenticatedUser,
  taskId: string,
  itemId: string
) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  const [task] = await db
    .select({ id: tasks.id, createdBy: tasks.createdBy })
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)))
    .limit(1);

  if (!task) {
    throw new TaskServiceError("Task tidak ditemukan.", 404);
  }

  if (user.role === "member" && task.createdBy !== user.id) {
    throw new TaskServiceError(
      "Hanya pembuat tugas atau admin divisi yang dapat menghapus bagian tugas.",
      403
    );
  }

  await db
    .delete(taskChecklists)
    .where(
      and(
        eq(taskChecklists.id, itemId),
        eq(taskChecklists.taskId, taskId),
        eq(taskChecklists.divisionId, divisionId)
      )
    );

  return getTaskById(user, taskId);
}

export async function deleteTask(user: AuthenticatedUser, taskId: string) {
  const divisionId = getDivisionId(user);
  await ensureActiveDivision(divisionId);

  await db.transaction(async (tx) => {
    const [task] = await tx
      .select({ id: tasks.id, createdBy: tasks.createdBy })
      .from(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)))
      .limit(1);

    if (!task) {
      throw new TaskServiceError("Task tidak ditemukan.", 404);
    }

    if (user.role === "member" && task.createdBy !== user.id) {
      throw new TaskServiceError(
        "Member hanya dapat menghapus task yang dibuat sendiri.",
        403
      );
    }

    await tx
      .delete(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.divisionId, divisionId)));
  });
}