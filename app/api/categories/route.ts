import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query('SELECT * FROM categories ORDER BY id ASC');
    return NextResponse.json(result.rows);
  } catch (error: unknown) {
    console.error('Failed to get categories:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการดึงข้อมูลหมวดหมู่';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
