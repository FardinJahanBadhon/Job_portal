import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, "migrations");

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set in .env");
  }

  const url = new URL(databaseUrl);
  const databaseName = url.pathname.replace(/^\//, "");
  const serverUrl = new URL(databaseUrl);
  serverUrl.pathname = "";

  const serverConnection = await mysql.createConnection({ uri: serverUrl.toString() });
  await serverConnection.query(
    `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4;`,
  );
  await serverConnection.end();
  console.log(`Ensured database \`${databaseName}\` exists.`);

  const connection = await mysql.createConnection({
    uri: databaseUrl,
    multipleStatements: true,
  });

  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  const [rows] = await connection.query<mysql.RowDataPacket[]>(
    "SELECT name FROM schema_migrations",
  );
  const applied = new Set(rows.map((row) => row.name as string));

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  let ranCount = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`skip  ${file} (already applied)`);
      continue;
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    console.log(`apply ${file}`);
    await connection.query(sql);
    await connection.query("INSERT INTO schema_migrations (name) VALUES (?)", [
      file,
    ]);
    ranCount++;
  }

  await connection.end();
  console.log(
    ranCount === 0
      ? "No pending migrations."
      : `Applied ${ranCount} migration(s).`,
  );
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
