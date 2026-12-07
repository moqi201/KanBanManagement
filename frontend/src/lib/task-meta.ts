import { TaskPriority, TaskStatus } from "@/types/task";

export function getPriorityMeta(priority: TaskPriority) {
  switch (priority) {
    case "high":
      return {
        label: "Tinggi",
        badgeVariant: "priorityHigh" as const,
        dotClass: "bg-[#6E3511]",
      };
    case "medium":
      return {
        label: "Sedang",
        badgeVariant: "priorityMedium" as const,
        dotClass: "bg-palette-olive",
      };
    case "low":
      return {
        label: "Rendah",
        badgeVariant: "priorityLow" as const,
        dotClass: "bg-palette-sage",
      };
    default:
      return {
        label: "Normal",
        badgeVariant: "outline" as const,
        dotClass: "bg-palette-sage",
      };
  }
}

export function getStatusLabel(status: TaskStatus) {
  switch (status) {
    case "done":
      return { label: "Selesai", badgeClass: "bg-palette-sage/20 text-palette-brown" };
    case "in_progress":
      return { label: "Berjalan", badgeClass: "bg-palette-olive/15 text-palette-olive" };
    default:
      return { label: "To Do", badgeClass: "bg-palette-cream text-palette-brown" };
  }
}
