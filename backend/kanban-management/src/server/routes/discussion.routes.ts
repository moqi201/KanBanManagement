import { Hono } from "hono";
import type { Context } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { ZodIssue } from "zod";
import type { AppEnv } from "../types";
import { authMiddleware } from "../middleware/auth.middleware";
import { requireDivisionMember } from "../middleware/permission.middleware";
import {
  createDiscussionMessageSchema,
  discussionQuerySchema,
} from "../validators/discussion.schema";
import {
  DiscussionServiceError,
  createDivisionMessage,
  getDivisionMessages,
} from "../services/discussion.service";

const discussionRoutes = new Hono<AppEnv>();

// Wajib login dan wajib merupakan anggota aktif divisi (division_admin / member)
discussionRoutes.use("/discussions", authMiddleware);
discussionRoutes.use("/discussions", requireDivisionMember);

function formatValidationErrors(issues: ZodIssue[]) {
  return issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

function handleDiscussionError(c: Context<AppEnv>, error: unknown) {
  if (error instanceof DiscussionServiceError) {
    return c.json(
      { success: false, message: error.message, errors: [] },
      error.status
    );
  }

  console.error(
    "Discussion API error:",
    error instanceof Error ? error.message : "Unknown error"
  );

  return c.json(
    { success: false, message: "Terjadi kesalahan pada server.", errors: [] },
    500
  );
}

const validateQuery = zValidator("query", discussionQuerySchema, (result, c) => {
  if (!result.success) {
    return c.json(
      {
        success: false,
        message: "Parameter query diskusi tidak valid.",
        errors: formatValidationErrors(result.error.issues),
      },
      400
    );
  }
});

const validateBody = zValidator(
  "json",
  createDiscussionMessageSchema,
  (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          message: "Pesan diskusi tidak valid.",
          errors: formatValidationErrors(result.error.issues),
        },
        400
      );
    }
  }
);

// GET /api/discussions?limit=50&after=ISO_TIMESTAMP
discussionRoutes.get("/discussions", validateQuery, async (c) => {
  try {
    const user = c.get("authUser");
    const query = c.req.valid("query");
    const messages = await getDivisionMessages(user, query);

    return c.json({
      success: true,
      message: "Pesan diskusi divisi berhasil diambil.",
      data: {
        messages,
        total: messages.length,
      },
    });
  } catch (error) {
    return handleDiscussionError(c, error);
  }
});

// POST /api/discussions
discussionRoutes.post("/discussions", validateBody, async (c) => {
  try {
    const user = c.get("authUser");
    const input = c.req.valid("json");
    const message = await createDivisionMessage(user, input);

    return c.json(
      {
        success: true,
        message: "Pesan berhasil dikirim.",
        data: { message },
      },
      201
    );
  } catch (error) {
    return handleDiscussionError(c, error);
  }
});

export { discussionRoutes };