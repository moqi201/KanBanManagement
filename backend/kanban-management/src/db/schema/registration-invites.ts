import { sql } from "drizzle-orm";
import {
  boolean,
  datetime,
  index,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

import { divisions } from "./divisions";
import { users } from "./users";

export const registrationInvites = mysqlTable(
  "registration_invites",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    token: varchar("token", { length: 64 }).notNull(),
    targetRole: mysqlEnum("target_role", [
      "division_admin",
      "member",
    ]).notNull(),
    divisionId: varchar("division_id", { length: 36 }).references(
      () => divisions.id,
      {
        onDelete: "cascade",
        onUpdate: "cascade",
      }
    ),
    createdBy: varchar("created_by", { length: 36 })
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),
    expiresAt: datetime("expires_at", { mode: "date" }).notNull(),
    isRevoked: boolean("is_revoked").notNull().default(false),
    createdAt: datetime("created_at", { mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("registration_invites_token_unique").on(table.token),
    index("idx_registration_invites_creator").on(
      table.createdBy,
      table.createdAt
    ),
    index("idx_registration_invites_division").on(table.divisionId),
  ]
);

export type RegistrationInvite = typeof registrationInvites.$inferSelect;
export type NewRegistrationInvite = typeof registrationInvites.$inferInsert;
