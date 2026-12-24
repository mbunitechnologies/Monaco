/**
 * Zero-setup local PostgreSQL for Monaco development.
 * Uses embedded-postgres so you do not need Docker or a system install.
 *
 * Usage:  node scripts/local-db.mjs
 * Stops with Ctrl+C. Data persists under .local-pg/
 */

import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const PORT = Number(process.env.PG_PORT || 5433);
const DATA_DIR = path.join(root, ".local-pg");

async function main() {
  let EmbeddedPostgres;
  try {
    EmbeddedPostgres = require("embedded-postgres").default;
  } catch {
    console.error(
      "Missing dependency: embedded-postgres\n  npm install -D embedded-postgres"
    );
    process.exit(1);
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });

  const pg = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: "postgres",
    password: "postgres",
    port: PORT,
    persistent: true,
  });

  console.log(`[local-db] starting embedded Postgres on port ${PORT}…`);
  await pg.initialise();
  await pg.start();
  console.log(`[local-db] ready`);
  console.log(`  DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:${PORT}/monaco?schema=public`);
  console.log(`  Data directory: ${DATA_DIR}`);
  console.log(`  Press Ctrl+C to stop.`);

  // Create database if needed
  try {
    await pg.createDatabase("monaco");
    console.log(`[local-db] database "monaco" created`);
  } catch (e) {
    // already exists is fine
    if (!String(e?.message || e).toLowerCase().includes("already")) {
      console.warn("[local-db] createDatabase:", e.message || e);
    }
  }

  const shutdown = async () => {
    console.log("\n[local-db] stopping…");
    try {
      await pg.stop();
    } catch {}
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  // Keep process alive
  await new Promise(() => {});
}

main().catch((err) => {
  console.error("[local-db] fatal:", err);
  process.exit(1);
});
