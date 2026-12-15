import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const body = await request.json();
    const { status, status_note, shipped_at } = body;

    const updates: string[] = [];
    const params: unknown[] = [];

    if (status !== undefined) {
      params.push(status);
      updates.push(`status = $${params.length}`);

      if (status === 'shipped') {
        if (shipped_at !== undefined && shipped_at !== null) {
          params.push(shipped_at);
          updates.push(`shipped_at = $${params.length}`);
        } else {
          updates.push(`shipped_at = COALESCE(shipped_at, CURRENT_TIMESTAMP)`);
        }
      }
    }

    if (status_note !== undefined) {
      params.push(status_note);
      updates.push(`status_note = $${params.length}`);
    }

    if (shipped_at !== undefined && status !== 'shipped') {
      params.push(shipped_at);
      updates.push(`shipped_at = $${params.length}`);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'ไม่มีข้อมูลที่ต้องอัปเดต' }, { status: 400 });
    }

    params.push(id);
    const sql = `UPDATE orders SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *;`;

    const result = await query(sql, params);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'ไม่พบคำสั่งซื้อ' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error: unknown) {
    console.error('Error updating order:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการอัปเดตคำสั่งซื้อ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
