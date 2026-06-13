import { NextRequest, NextResponse } from 'next/server';
import sql, { initDb } from '@/lib/db';
import { Transaction } from '@/lib/types';
import { auth } from '@clerk/nextjs/server';

// Never statically pre-render — always run at request time
export const dynamic = 'force-dynamic';

// ─── GET /api/transactions ────────────────────────────────────────────────────
// Returns all transactions ordered by date (newest first), then by created_at.
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await initDb(userId);

    const rows = await sql<Transaction[]>`
      SELECT id, amount, category, type, date, note,
             created_at AS "createdAt"
      FROM   transactions
      WHERE  user_id = ${userId}
      ORDER  BY date DESC, created_at DESC
    `;

    return NextResponse.json(rows, { status: 200 });
  } catch (err) {
    console.error('[GET /api/transactions]', err);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

// ─── POST /api/transactions ───────────────────────────────────────────────────
// Inserts a new transaction. Expects JSON body matching the Transaction type.
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await initDb(userId);

    const body = await request.json() as Transaction;
    const { id, amount, category, type, date, note, createdAt } = body;

    // Basic server-side validation
    if (!id || !amount || !category || !type || !date) {
      return NextResponse.json(
        { error: 'Missing required fields: id, amount, category, type, date' },
        { status: 400 }
      );
    }
    if (!['income', 'expense'].includes(type)) {
      return NextResponse.json({ error: 'type must be income or expense' }, { status: 400 });
    }
    if (amount <= 0) {
      return NextResponse.json({ error: 'amount must be positive' }, { status: 400 });
    }

    const [row] = await sql<Transaction[]>`
      INSERT INTO transactions (id, user_id, amount, category, type, date, note, created_at)
      VALUES (
        ${id},
        ${userId},
        ${amount},
        ${category},
        ${type},
        ${date},
        ${note ?? null},
        ${createdAt ?? new Date().toISOString()}
      )
      RETURNING id, amount, category, type, date, note, created_at AS "createdAt"
    `;

    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    console.error('[POST /api/transactions]', err);
    return NextResponse.json(
      { error: 'Failed to create transaction' },
      { status: 500 }
    );
  }
}
