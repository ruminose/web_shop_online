import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { getSessionAdmin } from '@/lib/auth';

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionAdmin();
    if (!session) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 401 });
    }

    const { id } = await props.params;
    const body = await request.json();
    const { name, role, password } = body;

    if (name !== undefined && !name?.trim()) {
      return NextResponse.json(
        { error: 'ชื่อผู้ดูแลระบบต้องไม่เป็นค่าว่าง' },
        { status: 400 }
      );
    }

    let sql = `UPDATE admin_users SET `;
    const updates: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (name) {
      updates.push(`name = $${paramIndex}`);
      params.push(name.trim());
      paramIndex++;
    }

    if (role) {
      updates.push(`role = $${paramIndex}`);
      params.push(role);
      paramIndex++;
    }

    // If password provided and non-empty, hash with bcrypt
    if (password && typeof password === 'string' && password.trim().length > 0) {
      if (password.trim().length < 4) {
        return NextResponse.json(
          { error: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร' },
          { status: 400 }
        );
      }
      const passwordHash = await bcrypt.hash(password.trim(), 10);
      updates.push(`password_hash = $${paramIndex}`);
      params.push(passwordHash);
      paramIndex++;
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'ไม่มีข้อมูลที่ต้องการอัปเดต' }, { status: 400 });
    }

    sql += updates.join(', ');
    sql += ` WHERE id = $${paramIndex} RETURNING id, username, name, role, created_at;`;
    params.push(id);

    const result = await query(sql, params);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'ไม่พบผู้ดูแลระบบ' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error: unknown) {
    console.error('Failed to update admin user:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการอัปเดตผู้ดูแลระบบ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionAdmin();
    if (!session) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 401 });
    }

    const { id } = await props.params;

    // Check if target is 'admin' (superadmin)
    const target = await query('SELECT username FROM admin_users WHERE id = $1', [id]);
    if (target.rows.length === 0) {
      return NextResponse.json({ error: 'ไม่พบผู้ดูแลระบบที่ต้องการลบ' }, { status: 404 });
    }

    if (target.rows[0].username === 'admin') {
      return NextResponse.json(
        { error: 'ไม่สามารถลบผู้ดูแลระบบหลัก (admin) ได้' },
        { status: 400 }
      );
    }

    if (Number(id) === session.id) {
      return NextResponse.json(
        { error: 'ไม่สามารถลบบัญชีของตัวเองขณะใช้งานอยู่ได้' },
        { status: 400 }
      );
    }

    await query('DELETE FROM admin_users WHERE id = $1', [id]);

    return NextResponse.json({ message: 'ลบผู้ดูแลระบบเรียบร้อยแล้ว' });
  } catch (error: unknown) {
    console.error('Failed to delete admin user:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการลบผู้ดูแลระบบ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
