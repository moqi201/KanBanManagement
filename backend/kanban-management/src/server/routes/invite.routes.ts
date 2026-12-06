import { Hono } from "hono";
import type { Context } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { ZodIssue } from "zod";

import type { AppEnv } from "../types";
import { authMiddleware } from "../middleware/auth.middleware";
import {
  createInviteSchema,
  registerViaInviteSchema,
} from "../validators/invite.schema";
import {
  InviteServiceError,
  createInviteLink,
  getPublicInviteInfo,
  listMyInvites,
  registerViaInviteToken,
  revokeInviteLink,
} from "../services/invite.service";

const inviteRoutes = new Hono<AppEnv>();

function formatValidationErrors(issues: ZodIssue[]) {
  return issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

function handleInviteError(c: Context<AppEnv>, error: unknown) {
  if (error instanceof InviteServiceError) {
    return c.json(
      {
        success: false,
        message: error.message,
        errors: [],
      },
      error.status
    );
  }

  console.error(
    "Invite API error:",
    error instanceof Error ? error.message : "Unknown error"
  );

  return c.json(
    {
      success: false,
      message: "Terjadi kesalahan pada server.",
      errors: [],
    },
    500
  );
}

// ==========================================
// ENDPOINT TERPROTEKSI (Platform Admin & Division Admin)
// ==========================================
inviteRoutes.use("/invites", authMiddleware);
inviteRoutes.use("/invites/*", authMiddleware);

// POST /api/invites -> Generate invite link baru
inviteRoutes.post(
  "/invites",
  zValidator("json", createInviteSchema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          message: "Data undangan tidak valid.",
          errors: formatValidationErrors(result.error.issues),
        },
        400
      );
    }
  }),
  async (c) => {
    try {
      const user = c.get("authUser");
      const input = c.req.valid("json");
      const data = await createInviteLink(user, input);

      return c.json(
        {
          success: true,
          message: "Tautan undangan registrasi berhasil dibuat.",
          data: { invite: data },
        },
        201
      );
    } catch (error) {
      return handleInviteError(c, error);
    }
  }
);

// GET /api/invites -> Lihat riwayat link undangan yang pernah dibuat
inviteRoutes.get("/invites", async (c) => {
  try {
    const user = c.get("authUser");
    const invites = await listMyInvites(user);

    return c.json({
      success: true,
      message: "Daftar tautan undangan berhasil diambil.",
      data: { invites },
    });
  } catch (error) {
    return handleInviteError(c, error);
  }
});

// PATCH /api/invites/:id/revoke -> Matikan / cabut link undangan
inviteRoutes.patch("/invites/:id/revoke", async (c) => {
  try {
    const user = c.get("authUser");
    const id = c.req.param("id");
    await revokeInviteLink(user, id);

    return c.json({
      success: true,
      message: "Tautan undangan berhasil dinonaktifkan.",
      data: null,
    });
  } catch (error) {
    return handleInviteError(c, error);
  }
});

// ==========================================
// ENDPOINT PUBLIK (Tanpa Auth untuk Calon Admin / Member)
// ==========================================

// GET /api/public/invites/:token -> Validasi token & ambil daftar divisi kosong
inviteRoutes.get("/public/invites/:token", async (c) => {
  try {
    const token = c.req.param("token");
    const info = await getPublicInviteInfo(token);

    return c.json({
      success: true,
      message: "Informasi undangan valid.",
      data: info,
    });
  } catch (error) {
    return handleInviteError(c, error);
  }
});

// POST /api/public/invites/:token/register -> Submit registrasi mandiri
inviteRoutes.post(
  "/public/invites/:token/register",
  zValidator("json", registerViaInviteSchema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          message: "Data registrasi tidak valid.",
          errors: formatValidationErrors(result.error.issues),
        },
        400
      );
    }
  }),
  async (c) => {
    try {
      const token = c.req.param("token");
      const input = c.req.valid("json");
      const user = await registerViaInviteToken(token, input);

      return c.json(
        {
          success: true,
          message: "Registrasi berhasil! Silakan masuk menggunakan akun Anda.",
          data: { user },
        },
        201
      );
    } catch (error) {
      return handleInviteError(c, error);
    }
  }
);

export { inviteRoutes };
