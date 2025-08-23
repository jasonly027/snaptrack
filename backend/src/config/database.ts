import { Pool } from "pg";
import loadSecret from "./secret_loader.js";
import { runner as migration_runner } from "node-pg-migrate";

const CONNECTION_TIMEOUT_MS = 1000 * 10; // 10 secs
const IDLE_TIMEOUT_MS = 1000 * 60; // 60 secs
const DATABASE_URL = loadSecret("DATABASE_URL");

const db = new Pool({
  connectionString: DATABASE_URL,
  connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
  idleTimeoutMillis: IDLE_TIMEOUT_MS,
});

await migration_runner({
  dbClient: await db.connect(),
  migrationsTable: "migrations",
  dir: "migrations",
  direction: "up",
});

export default db;
