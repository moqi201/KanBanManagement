import { randomUUID } from "node:crypto";
import { and, desc, eq, gt } from "drizzle-orm";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { db } from "../../db";
import { divisionMessages, users } from "../../db/schema";
import type { AppEnv } from "../types";
import type {
  CreateDiscussionMessageInput,
  DiscussionQueryInput,
} from "../validators/discussion.schema";

type SessionUser = AppEnv["Variables"]["authUser"];

export class DiscussionServiceError extends Error {
  status: ContentfulStatusCode;

  constructor(message: string, status: ContentfulStatusCode) {
    super(message);
    this.name = "DiscussionServiceError";
    this.status = status;
  }
}

function assertDivisionId(user: SessionUser): string {
  if (!user.divisionId) {
    throw new DiscussionServiceError(
      "Akun ini tidak terhubung dengan divisi mana pun.",
      403
    );
  }
  return user.divisionId;
}

export async function getDivisionMessages(
  user: SessionUser,
  query: DiscussionQueryInput
) {
  const divisionId = assertDivisionId(user);

  const conditions = [eq(divisionMessages.divisionId, divisionId)];
  if (query.after) {
    conditions.push(gt(divisionMessages.createdAt, new Date(query.after)));
  }

  const rows = await db
    .select({
      id: divisionMessages.id,
      divisionId: divisionMessages.divisionId,
      content: divisionMessages.content,
      createdAt: divisionMessages.createdAt,
      senderId: users.id,
      senderName: users.name,
      senderRole: users.role,
    })
    .from(divisionMessages)
    .innerJoin(users, eq(divisionMessages.senderId, users.id))
    .where(and(...conditions))
    .orderBy(desc(divisionMessages.createdAt))
    .limit(query.limit);

  return rows.reverse();
}

export async function createDivisionMessage(
  user: SessionUser,
  input: CreateDiscussionMessageInput
) {
  const divisionId = assertDivisionId(user);
  const id = randomUUID();

  await db.insert(divisionMessages).values({
    id,
    divisionId,
    senderId: user.id,
    content: input.content.trim(),
  });

  const [created] = await db
    .select({
      id: divisionMessages.id,
      divisionId: divisionMessages.divisionId,
      content: divisionMessages.content,
      createdAt: divisionMessages.createdAt,
      senderId: users.id,
      senderName: users.name,
      senderRole: users.role,
    })
    .from(divisionMessages)
    .innerJoin(users, eq(divisionMessages.senderId, users.id))
    .where(eq(divisionMessages.id, id))
    .limit(1);

  if (!created) {
    throw new Error("Pesan berhasil disimpan tetapi gagal dibaca kembali.");
  }

  return created;
}