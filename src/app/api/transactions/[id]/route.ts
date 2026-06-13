import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';

// ─── DELETE /api/transactions/[id] ───────────────────────────────────────────
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Missing transaction id' }, { status: 400 });
    }

    const result = await sql`
      DELETE FROM transactions
      WHERE  id = ${id}
      RETURNING id
    `;

    if (result.count === 0) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, id }, { status: 200 });
  } catch (err) {
    console.error('[DELETE /api/transactions/:id]', err);
    return NextResponse.json(
      { error: 'Failed to delete transaction' },
      { status: 500 }
    );
  }
}
