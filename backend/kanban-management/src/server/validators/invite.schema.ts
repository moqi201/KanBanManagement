import { z } from "zod";

export const createInviteSchema = z.object({
  expiresInDays: z
    .number()
    .int()
    .min(1, "Masa berlaku minimal 1 hari.")
    .max(30, "Masa berlaku maksimal 30 hari.")
    .optional()
    .default(7),
});

export const registerViaInviteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(160, "Email maksimal 160 karakter.")
    .transform((val) => val.toLowerCase()),
  password: z
    .string()
    .min(12, "Password minimal 12 karakter.")
    .max(120, "Password maksimal 120 karakter."),
  divisionId: z.string().uuid("ID divisi tidak valid.").optional(),
});

export type CreateInviteInput = z.infer<typeof createInviteSchema>;
export type RegisterViaInviteInput = z.infer<typeof registerViaInviteSchema>;
