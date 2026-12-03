import { z } from "zod";

export const discussionQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  after: z.string().datetime().optional(),
});

export const createDiscussionMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong.")
    .max(2000, "Pesan maksimal 2000 karakter."),
});

export type DiscussionQueryInput = z.infer<typeof discussionQuerySchema>;
export type CreateDiscussionMessageInput = z.infer<
  typeof createDiscussionMessageSchema
>;