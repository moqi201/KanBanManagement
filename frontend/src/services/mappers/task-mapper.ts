import { memberApi } from "@/services/member-api";
import {
  ChecklistSummary,
  Task,
  TaskAssigneeItem,
  TaskChecklistItem,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

export async function buildMemberNameMap(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  try {
    const members = await memberApi.getMembers();
    for (const m of members) {
      if (m.id && m.name) {
        map.set(m.id, m.name);
      }
    }
  } catch {
    // Abaikan jika endpoint /api/members dibatasi untuk role tertentu
  }
  return map;
}

function mapAssignees(
  t: Record<string, unknown>,
  memberNameMap?: Map<string, string>
): TaskAssigneeItem[] {
  const rawAssignees = Array.isArray(t.assignees)
    ? t.assignees
    : Array.isArray(t.taskAssignees)
    ? t.taskAssignees
    : Array.isArray(t.task_assignees)
    ? t.task_assignees
    : Array.isArray(t.assignedUsers)
    ? t.assignedUsers
    : Array.isArray(t.assigned_users)
    ? t.assigned_users
    : [];

  const assignees: TaskAssigneeItem[] = rawAssignees
    .map((item: unknown) => {
      if (typeof item === "string") {
        const id = item.trim();
        return { id, name: memberNameMap?.get(id) || "Member" };
      }
      const a = (item || {}) as Record<string, unknown>;
      const u = (
        a.user && typeof a.user === "object"
          ? a.user
          : a.member && typeof a.member === "object"
          ? a.member
          : a.assignee && typeof a.assignee === "object"
          ? a.assignee
          : a
      ) as Record<string, unknown>;

      const id = String(
        u.id || a.userId || a.user_id || a.memberId || a.member_id || ""
      );
      const resolvedName = String(
        u.name ||
          a.name ||
          a.userName ||
          a.user_name ||
          a.assigneeName ||
          a.assignee_name ||
          (id ? memberNameMap?.get(id) : "") ||
          u.email ||
          "Member"
      );

      return {
        id,
        name: resolvedName,
        email: u.email ? String(u.email) : a.email ? String(a.email) : undefined,
      };
    })
    .filter((a) => Boolean(a.id));

  if (assignees.length === 0) {
    const rawIds = Array.isArray(t.assigneeIds)
      ? t.assigneeIds
      : Array.isArray(t.assignee_ids)
      ? t.assignee_ids
      : [];
    rawIds.forEach((idVal: unknown) => {
      const id = String(idVal || "").trim();
      if (id) {
        assignees.push({ id, name: memberNameMap?.get(id) || "Member" });
      }
    });
  }

  return assignees;
}

function mapChecklists(
  t: Record<string, unknown>,
  memberNameMap?: Map<string, string>
): { checklists: TaskChecklistItem[]; checklistSummary: ChecklistSummary } {
  const rawChecklists = Array.isArray(t.checklists) ? t.checklists : [];
  const checklists: TaskChecklistItem[] = rawChecklists
    .map((item: unknown, index: number) => {
      const c = (item || {}) as Record<string, unknown>;
      const assigneeObj =
        c.assignee && typeof c.assignee === "object"
          ? (c.assignee as Record<string, unknown>)
          : null;
      const assigneeId = assigneeObj?.id
        ? String(assigneeObj.id)
        : c.assigneeId
        ? String(c.assigneeId)
        : null;
      const assigneeName = assigneeObj?.name
        ? String(assigneeObj.name)
        : assigneeId
        ? memberNameMap?.get(assigneeId) || "Member"
        : "";

      return {
        id: String(c.id || ""),
        taskId: String(c.taskId || c.task_id || t.id || ""),
        title: String(c.title || ""),
        isCompleted: Boolean(c.isCompleted ?? c.is_completed ?? false),
        position: typeof c.position === "number" ? c.position : index,
        assignee:
          assigneeId && assigneeName
            ? { id: assigneeId, name: assigneeName }
            : null,
        completedAt: c.completedAt
          ? String(c.completedAt)
          : c.completed_at
          ? String(c.completed_at)
          : null,
      };
    })
    .filter((c) => Boolean(c.id));

  const rawSummary =
    t.checklistSummary && typeof t.checklistSummary === "object"
      ? (t.checklistSummary as Record<string, unknown>)
      : null;

  return {
    checklists,
    checklistSummary: {
      total:
        typeof rawSummary?.total === "number"
          ? rawSummary.total
          : checklists.length,
      completed:
        typeof rawSummary?.completed === "number"
          ? rawSummary.completed
          : checklists.filter((c) => c.isCompleted).length,
    },
  };
}

export function mapTaskFromBackend(
  raw: unknown,
  memberNameMap?: Map<string, string>
): Task {
  const rawObj = (raw || {}) as Record<string, unknown>;
  const t = (
    rawObj.task && typeof rawObj.task === "object" ? rawObj.task : rawObj
  ) as Record<string, unknown>;

  const assignees = mapAssignees(t, memberNameMap);
  const { checklists, checklistSummary } = mapChecklists(t, memberNameMap);

  const firstAssignee = assignees[0];
  const allAssigneeNames =
    assignees.map((a) => a.name).filter(Boolean).join(", ") ||
    String(t.assignee_name || t.assigneeName || t.assignedToName || "");

  const rawDueDate =
    (t.dueDate as string | null) ?? (t.due_date as string | null) ?? undefined;

  return {
    id: String(t.id || ""),
    title: String(t.title || ""),
    description: t.description ? String(t.description) : undefined,
    status: (t.status as TaskStatus) || "todo",
    priority: (t.priority as TaskPriority) || "medium",
    assigned_to:
      firstAssignee?.id ||
      (t.assigned_to as string) ||
      (t.assignedTo as string) ||
      undefined,
    assignee_name: allAssigneeNames || undefined,
    assignees,
    checklists,
    checklistSummary,
    due_date: rawDueDate ? String(rawDueDate).slice(0, 10) : undefined,
    created_by: String(t.createdBy || t.created_by || ""),
    created_at: String(t.createdAt || t.created_at || ""),
    updated_at: String(t.updatedAt || t.updated_at || ""),
  };
}
