import postgres from 'postgres';

declare global {
  // Prevent multiple connections in development due to hot-reloading
  // eslint-disable-next-line no-var
  var _pgSql: ReturnType<typeof postgres> | undefined;
}

function getConnection() {
  if (globalThis._pgSql) return globalThis._pgSql;

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      'DATABASE_URL environment variable is not set.\n' +
      'Create a .env.local file with:\n' +
      'DATABASE_URL=your_neon_postgres_connection_string'
    );
  }

  const sql = postgres(connectionString, {
    ssl: 'require',       // Neon requires SSL
    max: 10,              // connection pool size
    idle_timeout: 20,     // close idle connections after 20s
    connect_timeout: 10,  // fail fast if DB unreachable
  });

  if (process.env.NODE_ENV !== 'production') {
    globalThis._pgSql = sql;
  }

  return sql;
}

// Lazy getter — connection is only created when first SQL query runs,
// NOT at module import time (avoids build-time errors without DATABASE_URL)
const sql = new Proxy(function () {} as unknown as ReturnType<typeof postgres>, {
  get(_target, prop) {
    const conn = getConnection();
    const value = (conn as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === 'function' ? value.bind(conn) : value;
  },
  apply(_target, _thisArg, args) {
    return (getConnection() as unknown as (...a: unknown[]) => unknown)(...args);
  },
});

export default sql;

/**
 * Ensures the transactions table exists and is seeded with demo data
 * if it's empty. Safe to call on every request (idempotent).
 */
export async function initDb(): Promise<void> {
  const db = getConnection();

  // Create table if it doesn't exist
  await db`
    CREATE TABLE IF NOT EXISTS transactions (
      id          TEXT PRIMARY KEY,
      amount      INTEGER NOT NULL CHECK (amount > 0),
      category    TEXT NOT NULL,
      type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      date        TEXT NOT NULL,
      note        TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Seed demo data only if table is empty
  const [{ count }] = await db`SELECT COUNT(*)::int AS count FROM transactions`;
  if (count > 0) return;

  await db`
    INSERT INTO transactions (id, amount, category, type, date, note, created_at) VALUES
      ('seed-1',  85000, 'Salary',        'income',  '2026-06-01', 'Monthly salary',       NOW()),
      ('seed-2',   3200, 'Food & Dining',  'expense', '2026-06-03', 'Grocery shopping',     NOW()),
      ('seed-3',   1500, 'Transport',      'expense', '2026-06-04', 'Uber rides',           NOW()),
      ('seed-4',  12000, 'Freelance',      'income',  '2026-06-05', 'UI design project',    NOW()),
      ('seed-5',   4800, 'Shopping',       'expense', '2026-06-07', 'New headphones',       NOW()),
      ('seed-6',    900, 'Entertainment',  'expense', '2026-06-08', 'Netflix + Spotify',    NOW()),
      ('seed-7',   2500, 'Health',         'expense', '2026-06-09', 'Gym membership',       NOW()),
      ('seed-8',  18000, 'Housing',        'expense', '2026-06-10', 'Monthly rent',         NOW()),
      ('seed-9',   1200, 'Food & Dining',  'expense', '2026-06-11', 'Restaurant dinner',    NOW()),
      ('seed-10',  5000, 'Investment',     'income',  '2026-06-12', 'Dividend payout',      NOW())
    ON CONFLICT (id) DO NOTHING
  `;
}
