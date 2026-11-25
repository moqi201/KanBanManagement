
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });
config({ path: ".env" });

const dbUser = process.env.DB_USER || process.env.DB_USERNAME || "root";
const dbDatabase = process.env.DB_NAME || process.env.DB_DATABASE || "kanban_management";
const dbHost = process.env.DB_HOST || "127.0.0.1";
const dbPort = process.env.DB_PORT || "3306";
const dbPassword = process.env.DB_PASSWORD || "";

const isTiDBorSSL =
  process.env.DB_SSL === "true" ||
  dbHost.includes("tidbcloud.com") ||
  Number(dbPort) === 4000;

const dbUrl =
  process.env.DATABASE_URL ||
  (isTiDBorSSL
    ? `mysql://${dbUser}:${encodeURIComponent(dbPassword)}@${dbHost}:${dbPort}/${dbDatabase}?ssl={"rejectUnauthorized":true}`
    : `mysql://${dbUser}:${encodeURIComponent(dbPassword)}@${dbHost}:${dbPort}/${dbDatabase}`);

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "mysql",

  dbCredentials: {
    url: dbUrl,
  },
});
