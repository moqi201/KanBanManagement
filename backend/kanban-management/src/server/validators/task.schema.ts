import { z } from "zod";

const dateStringRegex = /^\d{4}-\d{2}-\d{2}$/;

const optionalDateSchema = z
  .string()
  .regex(dateStringRegex, "Format tanggal harus YYYY-MM-DD.")
  .nullable()
  .optional();

export const taskQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  assigneeId: z.string().uuid().optional(),
  from: z.string().regex(dateStringRegex).optional(),
  to: z.string().regex(dateStringRegex).optional(),
  unscheduled: z.enum(["true", "false"]).optional(),
});

export const calendarTaskQuerySchema = z
  .object({
    from: z.string().regex(dateStringRegex, "Format tanggal mulai harus YYYY-MM-DD."),
    to: z.string().regex(dateStringRegex, "Format tanggal akhir harus YYYY-MM-DD."),
    status: z.enum(["todo", "in_progress", "done"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    assigneeId: z.string().uuid().optional(),
  })
  .refine((data) => data.from <= data.to, {
    message: "Tanggal 'from' tidak boleh lebih besar dari 'to'.",
    path: ["from"],
  });

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Judul task wajib diisi.")
      .max(160, "Judul task maksimal 160 karakter."),
    description: z.string().trim().max(5000).nullable().optional(),
    status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
    priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
    startDate: optionalDateSchema,
    dueDate: optionalDateSchema,
    assigneeIds: z.array(z.string().uuid()).max(20).optional().default([]),
  })
  .refine(
    (data) => {
      if (data.startDate && data.dueDate) {
        return data.startDate <= data.dueDate;
      }
      return true;
    },
    {
      message: "Tanggal mulai tidak boleh melewati tenggat waktu.",
      path: ["startDate"],
    }
  );

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Judul task wajib diisi.")
      .max(160, "Judul task maksimal 160 karakter.")
      .optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    status: z.enum(["todo", "in_progress", "done"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    startDate: optionalDateSchema,
    dueDate: optionalDateSchema,
    assigneeIds: z.array(z.string().uuid()).max(20).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.dueDate) {
        return data.startDate <= data.dueDate;
      }
      return true;
    },
    {
      message: "Tanggal mulai tidak boleh melewati tenggat waktu.",
      path: ["startDate"],
    }
  );

export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
export type CalendarTaskQueryInput = z.infer<typeof calendarTaskQuerySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;