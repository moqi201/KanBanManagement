import { z } from "zod";

export const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(120, "Nama lengkap maksimal 120 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(12, "Password minimal 12 karakter"),
  role: z.enum(["member", "admin"], {
    required_error: "Hak akses (role) wajib dipilih",
  }),
});

export type MemberFormValues = z.infer<typeof memberSchema>;