
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";

const isTiDBorSSL =
  process.env.DB_SSL === "true" ||
  (process.env.DB_HOST && process.env.DB_HOST.includes("tidbcloud.com")) ||
  Number(process.env.DB_PORT) === 4000;

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? process.env.DB_USERNAME ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? process.env.DB_DATABASE ?? "kanban_management",
  ssl: isTiDBorSSL
    ? {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
      }
    : undefined,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Inisialisasi Drizzle menggunakan MySQL Pool
export const db = drizzle(pool);

export { pool };
