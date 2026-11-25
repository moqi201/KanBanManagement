import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import argon2 from "argon2";

async function seedDemo() {
  loadEnvConfig(process.cwd());

  const { db } = await import("./index");
  const { divisions } = await import("./schema/divisions");
  const { users } = await import("./schema/users");
  const { tasks } = await import("./schema/tasks");
  const { taskAssignees } = await import("./schema/task-assignees");

  console.log("Seeding initial divisions, users, and tasks...");

  // 1. Divisions
  const itDiv = { id: "div-it-01", name: "Information Technology", slug: "it", isActive: true };
  const mktDiv = { id: "div-mkt-01", name: "Marketing", slug: "marketing", isActive: true };

  for (const div of [itDiv, mktDiv]) {
    const [existing] = await db.select().from(divisions).where(eq(divisions.id, div.id)).limit(1);
    if (!existing) {
      await db.insert(divisions).values(div);
      console.log(`Division created: ${div.name}`);
    }
  }

  // 2. Users
  const passwordHash = await argon2.hash("password123456", { type: argon2.argon2id });

  const demoUsers = [
    {
      id: "usr-it-01",
      divisionId: itDiv.id,
      name: "Alex Wibowo",
      email: "alex.it@kanban.com",
      passwordHash,
      role: "division_admin" as const,
      isActive: true,
    },
    {
      id: "usr-it-02",
      divisionId: itDiv.id,
      name: "Dimas Setiawan",
      email: "dimas.it@kanban.com",
      passwordHash,
      role: "member" as const,
      isActive: true,
    },
    {
      id: "usr-it-alias-1",
      divisionId: itDiv.id,
      name: "Dimas Setiawan",
      email: "member.it@kanban.com",
      passwordHash,
      role: "member" as const,
      isActive: true,
    },
    {
      id: "usr-mkt-01",
      divisionId: mktDiv.id,
      name: "Sarah Jenkins",
      email: "sarah.marketing@kanban.com",
      passwordHash,
      role: "division_admin" as const,
      isActive: true,
    },
    {
      id: "usr-mkt-alias-1",
      divisionId: mktDiv.id,
      name: "Sarah Jenkins",
      email: "admin.marketing@kanban.com",
      passwordHash,
      role: "division_admin" as const,
      isActive: true,
    },
    {
      id: "usr-mkt-02",
      divisionId: mktDiv.id,
      name: "Rian Pratama",
      email: "rian.marketing@kanban.com",
      passwordHash,
      role: "member" as const,
      isActive: true,
    },
    {
      id: "usr-mkt-alias-2",
      divisionId: mktDiv.id,
      name: "Rian Pratama",
      email: "member.marketing@kanban.com",
      passwordHash,
      role: "member" as const,
      isActive: true,
    },
  ];

  for (const u of demoUsers) {
    const [existing] = await db.select().from(users).where(eq(users.email, u.email)).limit(1);
    if (!existing) {
      await db.insert(users).values(u);
      console.log(`User created: ${u.name} (${u.email})`);
    }
  }

  // 3. Tasks
  const demoTasks = [
    {
      id: "task-it-01",
      divisionId: itDiv.id,
      createdBy: "usr-it-01",
      title: "Migrasi Database ke TiDB Cloud",
      description: "Melakukan setup cluster TiDB Cloud dan pengujian SSL TLS v1.2",
      status: "done" as const,
      priority: "high" as const,
      dueDate: "2026-11-28",
      assigneeIds: ["usr-it-01", "usr-it-02"],
    },
    {
      id: "task-it-02",
      divisionId: itDiv.id,
      createdBy: "usr-it-01",
      title: "Integrasi API Hono dengan Frontend",
      description: "Menghubungkan endpoint authentication, tasks, dan members secara end-to-end",
      status: "in_progress" as const,
      priority: "high" as const,
      dueDate: "2026-11-29",
      assigneeIds: ["usr-it-01"],
    },
    {
      id: "task-it-03",
      divisionId: itDiv.id,
      createdBy: "usr-it-01",
      title: "Implementasi Rate Limiter dan Security Audit",
      description: "Menambahkan proteksi CSRF, CORS strict origin, dan rate limiting di semua rute kritis",
      status: "todo" as const,
      priority: "medium" as const,
      dueDate: "2026-12-05",
      assigneeIds: ["usr-it-02"],
    },
    {
      id: "task-mkt-01",
      divisionId: mktDiv.id,
      createdBy: "usr-mkt-01",
      title: "Perencanaan Kampanye Q1 2027",
      description: "Menyusun strategi konten sosial media dan email blast untuk peluncuran fitur baru",
      status: "in_progress" as const,
      priority: "high" as const,
      dueDate: "2026-12-01",
      assigneeIds: ["usr-mkt-01", "usr-mkt-02"],
    },
    {
      id: "task-mkt-02",
      divisionId: mktDiv.id,
      createdBy: "usr-mkt-01",
      title: "Review Analitik Konversi Mingguan",
      description: "Mengevaluasi CTR email newsletter dan retensi pengguna aktif",
      status: "todo" as const,
      priority: "medium" as const,
      dueDate: "2026-12-10",
      assigneeIds: ["usr-mkt-02"],
    },
  ];

  for (const t of demoTasks) {
    const [existing] = await db.select().from(tasks).where(eq(tasks.id, t.id)).limit(1);
    if (!existing) {
      const { assigneeIds, ...taskData } = t;
      await db.insert(tasks).values(taskData);
      console.log(`Task created: ${t.title}`);

      for (const userId of assigneeIds) {
        await db.insert(taskAssignees).values({
          taskId: t.id,
          userId,
          divisionId: t.divisionId,
        });
      }
    }
  }

  console.log("Demo seed completed successfully!");
  process.exit(0);
}

seedDemo().catch((err) => {
  console.error("Demo seed failed:", err);
  process.exit(1);
});
