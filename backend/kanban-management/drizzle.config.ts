
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });
config({ path: ".env" });

const dbUrl =
  process.env.DATABASE_URL ||
  (process.env.DB_HOST?.includes("tidbcloud.com") || Number(process.env.DB_PORT) === 4000 || process.env.DB_SSL === "true"
    ? `mysql://${process.env.DB_USER}:${encodeURIComponent(process.env.DB_PASSWORD || "")}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME || "test"}?ssl={"rejectUnauthorized":true}`
    : `mysql://${process.env.DB_USER}:${encodeURIComponent(process.env.DB_PASSWORD || "")}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME || "kanban_management"}`);

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "mysql",

  dbCredentials: {
    url: dbUrl,
  },
});
