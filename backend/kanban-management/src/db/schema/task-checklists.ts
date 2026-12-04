import { sql } from "drizzle-orm";
import {
  boolean,
  datetime,
  index,
  int,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";

import { divisions } from "./divisions";
import { tasks } from "./tasks";
import { users } from "./users";

export const taskChecklists = mysqlTable(
  "task_checklists",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    taskId: varchar("task_id", { length: 36 })
      .notNull()
      .references(() => tasks.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),
    divisionId: varchar("division_id", { length: 36 })
      .notNull()
      .references(() => divisions.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    assigneeId: varchar("assignee_id", { length: 36 }).references(
      () => users.id,
      {
        onDelete: "set null",
        onUpdate: "cascade",
      }
    ),
    title: varchar("title", { length: 200 }).notNull(),
    isCompleted: boolean("is_completed").notNull().default(false),
    position: int("position").notNull().default(0),
    completedBy: varchar("completed_by", { length: 36 }).references(
      () => users.id,
      {
        onDelete: "set null",
        onUpdate: "cascade",
      }
    ),
    completedAt: datetime("completed_at", { mode: "date" }),
    createdAt: datetime("created_at", { mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_task_checklists_task_pos").on(table.taskId, table.position),
    index("idx_task_checklists_division_assignee").on(
      table.divisionId,
      table.assigneeId
    ),
  ]
);

export type TaskChecklist = typeof taskChecklists.$inferSelect;
export type NewTaskChecklist = typeof taskChecklists.$inferInsert;