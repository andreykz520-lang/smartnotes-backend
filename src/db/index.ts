import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

// На этапе `next build` (сбор данных страниц) Amvera не передаёт переменные окружения,
// а модуль импортируется роутами. Проверяем DATABASE_URL только вне фазы сборки;
// пул создаётся без подключения (pg подключается лениво, при первом запросе).
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const BUILD_PLACEHOLDER_DATABASE_URL = "postgresql://build:build@localhost:5432/build";

if (!databaseUrl && !isBuildPhase) {
  throw new Error("DATABASE_URL is required");
}

const cleanDatabaseUrl = (databaseUrl || (isBuildPhase ? BUILD_PLACEHOLDER_DATABASE_URL : ""))
  .replace('&channel_binding=require', '')
  .replace('?channel_binding=require&', '?');

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: cleanDatabaseUrl,
    ssl: {
      rejectUnauthorized: false,
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });
