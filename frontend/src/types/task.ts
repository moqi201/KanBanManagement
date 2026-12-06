export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface TaskChecklistItem {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  assignee: {
    id: string;
    name: string;
  } | null;
  completedAt: string | null;
}

export interface ChecklistSummary {
  total: number;
  completed: number;
}

export interface CreateTaskChecklistDraft {
  title: string;
  assigneeId: string | null;
}

export interface TaskAssigneeItem {
  id: string;
  name: string;
  email?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to?: string;
  assignee_name?: string;
  assignees?: TaskAssigneeItem[];
  checklists?: TaskChecklistItem[];
  checklistSummary?: ChecklistSummary;
  due_date?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority: TaskPriority;
  assigned_to?: string;
  assigneeIds?: string[];
  checklists?: CreateTaskChecklistDraft[];
  due_date?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigned_to?: string;
  assigneeIds?: string[];
  checklists?: CreateTaskChecklistDraft[];
  due_date?: string;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  assigneeId?: string;
}