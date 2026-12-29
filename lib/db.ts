type QueryResult<T> = { rows: T[] };

type D1Prepared = {
  bind: (...values: unknown[]) => D1Prepared;
  all: <T>() => Promise<{ results?: T[] }>;
  run: () => Promise<unknown>;
};

type D1DatabaseLike = {
  prepare: (query: string) => D1Prepared;
  exec: (query: string) => Promise<unknown>;
};

type PGliteLike = {
  query: <T>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
  exec: (sql: string) => Promise<unknown>;
  transaction: <T>(fn: (tx: PGliteLike) => Promise<T>) => Promise<T>;
  close: () => Promise<void>;
};

type PgPoolLike = {
  query: (text: string, params?: unknown[]) => Promise<QueryResult<Record<string, unknown>>>;
};

const cache = globalThis as unknown as {
  dbPool?: PgPoolLike;
  dbLocal?: Promise<PGliteLike>;
  d1Ready?: Promise<D1DatabaseLike | null>;
};

export function isCloudflareWorker(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
}

function databaseUrl(): string {
  return process.env.DATABASE_URL?.trim() ?? "";
}

function publishedApp(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export async function getD1(): Promise<D1DatabaseLike | null> {
  if (!isCloudflareWorker()) return null;
  cache.d1Ready ??= loadD1().catch(() => null);
  return cache.d1Ready;
}

async function loadD1(): Promise<D1DatabaseLike | null> {
  try {
    const workers = (await import("cloudflare:workers")) as {
      env?: { DB?: D1DatabaseLike };
    };
    const db = workers.env?.DB;
    if (!db) return null;
    // D1 exec() splits on newlines, so schema setup uses a single prepared statement.
    await db
      .prepare(
        "create table if not exists booking_requests (id text primary key, created_at text not null default (datetime('now')), status text not null default 'received', appointment_type text not null, metro_slug text not null, office_slugs text not null, date_start text not null, date_end text not null, time_of_day text not null, full_name text not null, email text not null, phone text not null, sms_opt_in integer not null, notes text, stripe_customer_id text, stripe_setup_intent_id text, stripe_payment_method_id text, stripe_payment_intent_id text, card_status text default 'pending', payment_status text not null default 'unpaid', demo_mode integer not null default 1)",
      )
      .run();
    await addD1Column(db, "alter table booking_requests add column stripe_payment_method_id text");
    await addD1Column(db, "alter table booking_requests add column stripe_payment_intent_id text");
    await addD1Column(db, "alter table booking_requests add column card_status text default 'pending'");
    await addD1Column(db, "alter table booking_requests add column verification_code text");
    await addD1Column(db, "alter table booking_requests add column stripe_refund_id text");
    await addD1Column(db, "alter table booking_requests add column refunded_at text");
    await addD1Column(db, "alter table booking_requests add column vertical text");
    await addD1Column(db, "alter table booking_requests add column conditional_approved integer");
    await addD1Column(db, "alter table booking_requests add column alerts_paused integer not null default 0");
    await addD1Column(db, "alter table booking_requests add column alert_expires_at text");
    await addD1Column(db, "alter table booking_requests add column matching_slot_found integer not null default 0");
    await addD1Column(db, "alter table booking_requests add column stripe_checkout_session_id text");
    await addD1Column(db, "alter table booking_requests add column booked_at text");
    await db
      .prepare(
        "create table if not exists sms_messages (id text primary key, request_id text, direction text not null, from_number text not null, to_number text not null, body text not null, twilio_sid text, created_at text not null default (datetime('now')))",
      )
      .run();
    await db.prepare("create index if not exists sms_messages_request_id_idx on sms_messages (request_id, created_at)").run();
    return db;
  } catch (error) {
    console.error("[d1] unavailable", error instanceof Error ? error.message : "unknown");
    return null;
  }
}

export async function durableStoreAvailable(): Promise<boolean> {
  if (databaseUrl() !== "") return true;
  if (await getD1()) return true;
  return !isCloudflareWorker();
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const d1 = await getD1();
  if (d1) return queryD1<T>(d1, text, params);

  if (databaseUrl() !== "") {
    cache.dbPool ??= await startPool();
    return (await cache.dbPool.query(text, params)).rows as T[];
  }

  if (isCloudflareWorker()) {
    throw new Error("No durable store is configured on this Worker.");
  }

  const building =
    process.env.npm_lifecycle_event === "build" ||
    process.env.NEXT_PHASE === "phase-production-build";
  if (publishedApp() && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }

  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

async function startPool(): Promise<PgPoolLike> {
  const pg = await import("pg");
  const Pool = pg.default?.Pool ?? pg.Pool;
  return new Pool({ connectionString: databaseUrl(), max: 5 });
}

async function addD1Column(db: D1DatabaseLike, statement: string): Promise<void> {
  try {
    await db.prepare(statement).run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/duplicate column/i.test(message)) throw error;
  }
}

async function queryD1<T>(db: D1DatabaseLike, text: string, params: unknown[]): Promise<T[]> {
  const indexes: number[] = [];
  const converted = text.replace(/::[a-zA-Z[\]]+/g, "").replace(/\$(\d+)/g, (_, index) => {
    indexes.push(Number(index) - 1);
    return "?";
  });
  const bound = indexes.map((index) => {
    const value = params[index];
    if (Array.isArray(value)) return JSON.stringify(value);
    if (typeof value === "boolean") return value ? 1 : 0;
    return value;
  });
  const statement = db.prepare(converted).bind(...bound);
  const result = await statement.all<T>();
  return result.results ?? [];
}

async function startLocal(): Promise<PGliteLike> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { readdir, readFile } = await import("node:fs/promises");
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite") as unknown as PGliteLike;
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}
