import { randomBytes, randomUUID } from "node:crypto";
import argon2 from "argon2";
import { and, asc, desc, eq, gt, notInArray } from "drizzle-orm";
import type { ContentfulStatusCode } from "hono/utils/http-status";

import { db } from "../../db";
import { divisions, registrationInvites, users } from "../../db/schema";
import type { AuthenticatedUser } from "../types";
import type {
  CreateInviteInput,
  RegisterViaInviteInput,
} from "../validators/invite.schema";

export class InviteServiceError extends Error {
  status: ContentfulStatusCode;

  constructor(message: string, status: ContentfulStatusCode) {
    super(message);
    this.name = "InviteServiceError";
    this.status = status;
  }
}

function getFrontendBaseUrl(): string {
  return (
    process.env.FRONTEND_URL ||
    process.env.APP_ORIGIN ||
    process.env.CORS_ORIGINS?.split(",")[0]?.trim() ||
    process.env.CORS_ORIGIN?.split(",")[0]?.trim() ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

function isDuplicateEntry(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const databaseError = error as {
    code?: unknown;
    errno?: unknown;
  };

  return (
    databaseError.code === "ER_DUP_ENTRY" ||
    databaseError.errno === 1062
  );
}

async function getAvailableDivisionsForAdmin() {
  // Cari seluruh divisionId yang sudah memiliki division_admin aktif
  const assignedAdminRows = await db
    .select({ divisionId: users.divisionId })
    .from(users)
    .where(
      and(
        eq(users.role, "division_admin"),
        eq(users.isActive, true)
      )
    );

  const occupiedDivisionIds = assignedAdminRows
    .map((r) => r.divisionId)
    .filter((id): id is string => Boolean(id));

  const conditions = [eq(divisions.isActive, true)];
  if (occupiedDivisionIds.length > 0) {
    conditions.push(notInArray(divisions.id, occupiedDivisionIds));
  }

  return db
    .select({
      id: divisions.id,
      name: divisions.name,
      slug: divisions.slug,
    })
    .from(divisions)
    .where(and(...conditions))
    .orderBy(asc(divisions.name));
}

export async function createInviteLink(
  user: AuthenticatedUser,
  input: CreateInviteInput
) {
  if (user.role !== "platform_admin" && user.role !== "division_admin") {
    throw new InviteServiceError(
      "Anda tidak memiliki izin untuk membuat tautan undangan.",
      403
    );
  }

  let targetRole: "division_admin" | "member";
  let divisionId: string | null = null;

  if (user.role === "platform_admin") {
    targetRole = "division_admin";
    divisionId = null;
  } else {
    if (!user.divisionId) {
      throw new InviteServiceError(
        "Akun Division Admin tidak terhubung ke divisi mana pun.",
        403
      );
    }

    const [division] = await db
      .select({ id: divisions.id, isActive: divisions.isActive })
      .from(divisions)
      .where(eq(divisions.id, user.divisionId))
      .limit(1);

    if (!division || !division.isActive) {
      throw new InviteServiceError(
        "Divisi tidak ditemukan atau sedang nonaktif.",
        403
      );
    }

    targetRole = "member";
    divisionId = user.divisionId;
  }

  const id = randomUUID();
  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(
    Date.now() + (input.expiresInDays ?? 7) * 24 * 60 * 60 * 1000
  );

  await db.insert(registrationInvites).values({
    id,
    token,
    targetRole,
    divisionId,
    createdBy: user.id,
    expiresAt,
    isRevoked: false,
  });

  const inviteUrl = `${getFrontendBaseUrl()}/register-invite?token=${token}`;

  return {
    id,
    token,
    targetRole,
    divisionId,
    inviteUrl,
    expiresAt,
  };
}

export async function listMyInvites(user: AuthenticatedUser) {
  if (user.role !== "platform_admin" && user.role !== "division_admin") {
    throw new InviteServiceError("Akses ditolak.", 403);
  }

  const rows = await db
    .select({
      id: registrationInvites.id,
      token: registrationInvites.token,
      targetRole: registrationInvites.targetRole,
      divisionId: registrationInvites.divisionId,
      divisionName: divisions.name,
      expiresAt: registrationInvites.expiresAt,
      isRevoked: registrationInvites.isRevoked,
      createdAt: registrationInvites.createdAt,
    })
    .from(registrationInvites)
    .leftJoin(divisions, eq(registrationInvites.divisionId, divisions.id))
    .where(eq(registrationInvites.createdBy, user.id))
    .orderBy(desc(registrationInvites.createdAt));

  const baseUrl = getFrontendBaseUrl();
  return rows.map((row) => ({
    ...row,
    inviteUrl: `${baseUrl}/register-invite?token=${row.token}`,
    isExpired: row.expiresAt <= new Date(),
  }));
}

export async function revokeInviteLink(
  user: AuthenticatedUser,
  inviteId: string
) {
  const [invite] = await db
    .select()
    .from(registrationInvites)
    .where(eq(registrationInvites.id, inviteId))
    .limit(1);

  if (!invite) {
    throw new InviteServiceError("Tautan undangan tidak ditemukan.", 404);
  }

  if (user.role !== "platform_admin" && invite.createdBy !== user.id) {
    throw new InviteServiceError(
      "Anda tidak berhak menonaktifkan tautan undangan ini.",
      403
    );
  }

  await db
    .update(registrationInvites)
    .set({ isRevoked: true })
    .where(eq(registrationInvites.id, inviteId));
}

export async function getPublicInviteInfo(token: string) {
  const [invite] = await db
    .select()
    .from(registrationInvites)
    .where(
      and(
        eq(registrationInvites.token, token),
        eq(registrationInvites.isRevoked, false),
        gt(registrationInvites.expiresAt, new Date())
      )
    )
    .limit(1);

  if (!invite) {
    throw new InviteServiceError(
      "Tautan undangan tidak valid, sudah dicabut, atau kedaluwarsa.",
      404
    );
  }

  if (invite.targetRole === "division_admin") {
    const availableDivisions = await getAvailableDivisionsForAdmin();
    return {
      targetRole: "division_admin" as const,
      expiresAt: invite.expiresAt,
      availableDivisions,
      lockedDivision: null,
    };
  }

  // targetRole === "member"
  if (!invite.divisionId) {
    throw new InviteServiceError("Konfigurasi divisi undangan tidak valid.", 400);
  }

  const [division] = await db
    .select({
      id: divisions.id,
      name: divisions.name,
      slug: divisions.slug,
      isActive: divisions.isActive,
    })
    .from(divisions)
    .where(eq(divisions.id, invite.divisionId))
    .limit(1);

  if (!division || !division.isActive) {
    throw new InviteServiceError(
      "Divisi tujuan sudah tidak aktif atau tidak ditemukan.",
      400
    );
  }

  return {
    targetRole: "member" as const,
    expiresAt: invite.expiresAt,
    availableDivisions: [],
    lockedDivision: {
      id: division.id,
      name: division.name,
      slug: division.slug,
    },
  };
}

export async function registerViaInviteToken(
  token: string,
  input: RegisterViaInviteInput
) {
  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  return db.transaction(async (tx) => {
    const [invite] = await tx
      .select()
      .from(registrationInvites)
      .where(
        and(
          eq(registrationInvites.token, token),
          eq(registrationInvites.isRevoked, false),
          gt(registrationInvites.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!invite) {
      throw new InviteServiceError(
        "Tautan undangan tidak valid atau sudah kedaluwarsa.",
        400
      );
    }

    // Pastikan email belum dipakai akun lain
    const [existingEmail] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);

    if (existingEmail) {
      throw new InviteServiceError(
        "Email sudah terdaftar. Silakan gunakan email lain atau langsung login.",
        409
      );
    }

    let finalDivisionId: string;

    if (invite.targetRole === "division_admin") {
      if (!input.divisionId) {
        throw new InviteServiceError(
          "Silakan pilih divisi yang akan Anda pimpin.",
          400
        );
      }

      const [division] = await tx
        .select({
          id: divisions.id,
          name: divisions.name,
          isActive: divisions.isActive,
        })
        .from(divisions)
        .where(eq(divisions.id, input.divisionId))
        .limit(1);

      if (!division || !division.isActive) {
        throw new InviteServiceError(
          "Divisi tidak ditemukan atau sedang nonaktif.",
          404
        );
      }

      // Guard race-condition: cek ulang apakah divisi ini baru saja diisi admin aktif lain
      const [existingDivisionAdmin] = await tx
        .select({ id: users.id })
        .from(users)
        .where(
          and(
            eq(users.divisionId, input.divisionId),
            eq(users.role, "division_admin"),
            eq(users.isActive, true)
          )
        )
        .limit(1);

      if (existingDivisionAdmin) {
        throw new InviteServiceError(
          `Divisi "${division.name}" baru saja terisi oleh Admin Divisi lain. Silakan pilih divisi lain yang tersedia.`,
          409
        );
      }

      finalDivisionId = division.id;
    } else {
      // targetRole === "member": kunci ke divisionId milik invite
      if (!invite.divisionId) {
        throw new InviteServiceError("Undangan divisi tidak valid.", 400);
      }

      const [division] = await tx
        .select({ id: divisions.id, isActive: divisions.isActive })
        .from(divisions)
        .where(eq(divisions.id, invite.divisionId))
        .limit(1);

      if (!division || !division.isActive) {
        throw new InviteServiceError(
          "Divisi tujuan sudah tidak aktif.",
          400
        );
      }

      finalDivisionId = division.id;
    }

    const newUserId = randomUUID();

    try {
      await tx.insert(users).values({
        id: newUserId,
        divisionId: finalDivisionId,
        name: input.name,
        email: input.email,
        passwordHash,
        role: invite.targetRole,
        isActive: true,
      });
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new InviteServiceError(
          "Email sudah terdaftar. Silakan gunakan email lain atau langsung login.",
          409
        );
      }

      throw error;
    }

    return {
      id: newUserId,
      name: input.name,
      email: input.email,
      role: invite.targetRole,
      divisionId: finalDivisionId,
    };
  });
}
