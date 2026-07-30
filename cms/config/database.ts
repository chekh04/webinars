import path from "path";
import type { Core } from "@strapi/strapi";

/**
 * - Local dev: SQLite file (DATABASE_FILENAME), same as before.
 * - Production: set DATABASE_URL (PostgreSQL). Data lives in the DB service, not on the app disk,
 *   so redeploys do not wipe content. Use Neon, Supabase, Render Postgres, etc.
 *
 * With Supabase use the *session* pooler (port 5432). The transaction pooler (6543) drops
 * prepared statements and session state, which breaks Strapi's schema migrations, and the
 * direct `db.<ref>.supabase.co` host is IPv6-only.
 */
export default ({
  env,
}: Core.Config.Shared.ConfigParams) => {
  const databaseUrl = env("DATABASE_URL");

  if (databaseUrl) {
    const useSsl = env.bool("DATABASE_SSL", false);
    return {
      connection: {
        client: "postgres" as const,
        connection: {
          connectionString: databaseUrl,
          ...(useSsl
            ? {
                ssl: {
                  rejectUnauthorized: env.bool(
                    "DATABASE_SSL_REJECT_UNAUTHORIZED",
                    false,
                  ),
                },
              }
            : {}),
        },
        // Poolers cap concurrent connections per project, so keep the app's pool small.
        pool: {
          min: env.int("DATABASE_POOL_MIN", 0),
          max: env.int("DATABASE_POOL_MAX", 5),
        },
        acquireConnectionTimeout: env.int("DATABASE_CONNECTION_TIMEOUT", 60000),
      },
    };
  }

  const raw = env("DATABASE_FILENAME", ".tmp/data.db");
  const filename = path.isAbsolute(raw)
    ? raw
    : path.join(process.cwd(), raw);

  return {
    connection: {
      client: "sqlite" as const,
      connection: {
        filename,
      },
      useNullAsDefault: true,
    },
  };
};
