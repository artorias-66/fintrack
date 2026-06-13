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
 * Ensures the transactions table exists, has a user_id column,
 * and is seeded with demo data for the specific user if it's their first time.
 */
export async function initDb(userId: string): Promise<void> {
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

  // Check if user_id column exists
  const columns = await db`
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name='transactions' AND column_name='user_id'
  `;
  
  if (columns.length === 0) {
    await db`ALTER TABLE transactions ADD COLUMN user_id TEXT`;
    await db`DELETE FROM transactions`; // clear old unassigned seed data
    await db`ALTER TABLE transactions ALTER COLUMN user_id SET NOT NULL`;
  }

  // Seed demo data ONLY for this specific user if they have 0 transactions
  const [{ count }] = await db`SELECT COUNT(*)::int AS count FROM transactions WHERE user_id = ${userId}`;
  if (count > 0) return;

  await db`
    INSERT INTO transactions (id, user_id, amount, category, type, date, note, created_at) VALUES
      (${'seed-1-' + userId}, ${userId},  85000, 'Salary',        'income',  '2026-06-01', 'Monthly salary',       NOW()),
      (${'seed-2-' + userId}, ${userId},   3200, 'Food & Dining',  'expense', '2026-06-03', 'Grocery shopping',     NOW()),
      (${'seed-3-' + userId}, ${userId},   1500, 'Transport',      'expense', '2026-06-04', 'Uber rides',           NOW()),
      (${'seed-4-' + userId}, ${userId},  12000, 'Freelance',      'income',  '2026-06-05', 'UI design project',    NOW()),
      (${'seed-5-' + userId}, ${userId},   4800, 'Shopping',       'expense', '2026-06-07', 'New headphones',       NOW()),
      (${'seed-6-' + userId}, ${userId},    900, 'Entertainment',  'expense', '2026-06-08', 'Netflix + Spotify',    NOW()),
      (${'seed-7-' + userId}, ${userId},   2500, 'Health',         'expense', '2026-06-09', 'Gym membership',       NOW()),
      (${'seed-8-' + userId}, ${userId},  18000, 'Housing',        'expense', '2026-06-10', 'Monthly rent',         NOW()),
      (${'seed-9-' + userId}, ${userId},   1200, 'Food & Dining',  'expense', '2026-06-11', 'Restaurant dinner',    NOW()),
      (${'seed-10-'+ userId}, ${userId},  5000, 'Investment',     'income',  '2026-06-12', 'Dividend payout',      NOW())
    ON CONFLICT (id) DO NOTHING
  `;
}
