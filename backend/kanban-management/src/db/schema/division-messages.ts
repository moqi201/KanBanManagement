import {
  index,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";
import { divisions } from "./divisions";
import { users } from "./users";

export const divisionMessages = mysqlTable(
  "division_messages",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    divisionId: varchar("division_id", { length: 36 })
      .notNull()
      .references(() => divisions.id, {
        onDelete: "cascade",
        onUpdate: "restrict",
      }),
    senderId: varchar("sender_id", { length: 36 })
      .notNull()
      .references(() => users.id, {
        onDelete: "restrict",
        onUpdate: "restrict",
      }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_division_messages_division_created").on(
      table.divisionId,
      table.createdAt
    ),
  ]
);