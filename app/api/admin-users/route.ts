import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { getSessionAdmin } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSessionAdmin();
    if (!session) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 401 });
    }

    const result = await query(
      'SELECT id, username, name, role, created_at FROM admin_users ORDER BY id ASC'
    );
    return NextResponse.json(result.rows);
  } catch (error: unknown) {
    console.error('Failed to get admin users:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ดูแลระบบ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionAdmin();
    if (!session) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 401 });
    }

    const body = await request.json();
    const { username, password, name, role } = body;

    if (!username?.trim() || !password?.trim() || !name?.trim()) {
      return NextResponse.json(
        { error: 'กรุณากรอก Username, Password, และชื่อผู้ดูแลให้ครบถ้วน' },
        { status: 400 }
      );
    }

    if (password.trim().length < 4) {
      return NextResponse.json(
        { error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร' },
        { status: 400 }
      );
    }

    // Check duplicate username
    const dupCheck = await query(
      'SELECT id FROM admin_users WHERE username = $1',
      [username.trim()]
    );
    if (dupCheck.rows.length > 0) {
      return NextResponse.json(
        { error: 'Username นี้มีอยู่ในระบบแล้ว กรุณาใช้ชื่ออื่น' },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password.trim(), 10);

    const result = await query(
      `INSERT INTO admin_users (username, password_hash, name, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, name, role, created_at;`,
      [
        username.trim(),
        passwordHash,
        name.trim(),
        role || 'admin',
      ]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error: unknown) {
    console.error('Failed to create admin user:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการสร้างผู้ดูแลระบบ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
