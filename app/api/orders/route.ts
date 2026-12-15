import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import path from 'path';
import fs from 'fs/promises';

function generateOrderCode(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const prefix = Array.from({ length: 2 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${prefix}${day}${month}-${suffix}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code')?.trim();

    // Exact order code lookup for customer tracking
    if (code) {
      const isNumeric = /^\d+$/.test(code);
      const exactResult = await query(
        `SELECT * FROM orders WHERE UPPER(order_code) = UPPER($1) ${isNumeric ? 'OR id = $2' : ''} LIMIT 1`,
        isNumeric ? [code, parseInt(code, 10)] : [code]
      );
      if (exactResult.rows.length === 0) {
        return NextResponse.json({ error: 'รหัสคำสั่งซื้อผิด ไม่พบข้อมูลในระบบ' }, { status: 404 });
      }
      return NextResponse.json(exactResult.rows[0]);
    }

    const search = searchParams.get('search')?.trim() || '';
    const date = searchParams.get('date')?.trim() || '';
    const sort = searchParams.get('sort')?.trim() || 'date-desc';

    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`);
      sql += ` AND (
        order_code ILIKE $${params.length} OR
        customer_name ILIKE $${params.length} OR
        customer_phone ILIKE $${params.length} OR
        customer_address ILIKE $${params.length}
      )`;
    }

    if (date) {
      params.push(date);
      sql += ` AND DATE(created_at) = $${params.length}::date`;
    }

    if (sort === 'price-desc') {
      sql += ' ORDER BY total_amount DESC, id DESC';
    } else if (sort === 'price-asc') {
      sql += ' ORDER BY total_amount ASC, id ASC';
    } else if (sort === 'date-asc') {
      sql += ' ORDER BY created_at ASC, id ASC';
    } else {
      sql += ' ORDER BY created_at DESC, id DESC';
    }

    const result = await query(sql, params);
    return NextResponse.json(result.rows);
  } catch (error: unknown) {
    console.error('Failed to get orders:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการดึงคำสั่งซื้อ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let order_code = '';
    let customer_name = '';
    let customer_phone = '';
    let customer_address = '';
    let itemsRaw: unknown = null;
    let total_amount = '';
    let payment_method = 'promptpay';
    let slip_url: string | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      order_code = (formData.get('order_code') as string) || '';
      customer_name = (formData.get('customer_name') as string) || '';
      customer_phone = (formData.get('customer_phone') as string) || '';
      customer_address = (formData.get('customer_address') as string) || '';
      const itemsStr = formData.get('items') as string;
      if (itemsStr) {
        try {
          itemsRaw = JSON.parse(itemsStr);
        } catch {
          itemsRaw = null;
        }
      }
      total_amount = (formData.get('total_amount') as string) || '';
      payment_method = (formData.get('payment_method') as string) || 'promptpay';

      const file = formData.get('slip') as File | null;
      if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'slips');
        await fs.mkdir(uploadDir, { recursive: true });

        const rawExt = path.extname(file.name || '').toLowerCase();
        const ext = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(rawExt) ? rawExt : '.jpg';
        const fileName = `slip-${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
        const filePath = path.join(uploadDir, fileName);
        await fs.writeFile(filePath, buffer);
        slip_url = `/uploads/slips/${fileName}`;
      }
    } else {
      const body = await request.json();
      order_code = body.order_code || '';
      customer_name = body.customer_name || '';
      customer_phone = body.customer_phone || '';
      customer_address = body.customer_address || '';
      itemsRaw = body.items;
      total_amount = body.total_amount || '';
      payment_method = body.payment_method || 'promptpay';
      slip_url = body.slip_url || null;
    }

    if (!customer_name.trim() || !customer_phone.trim() || !customer_address.trim() || !itemsRaw || !total_amount) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลการสั่งซื้อให้ครบถ้วน' }, { status: 400 });
    }

    // Require slip_url for PromptPay
    if (payment_method === 'promptpay' && !slip_url) {
      return NextResponse.json({ error: 'กรุณาแนบหลักฐานการโอนเงิน (สลิป) สำหรับการชำระเงินผ่าน PromptPay' }, { status: 400 });
    }

    const numericTotal = parseFloat(String(total_amount));
    if (isNaN(numericTotal) || numericTotal <= 0) {
      return NextResponse.json({ error: 'ยอดรวมต้องมากกว่า 0' }, { status: 400 });
    }

    if (!order_code.trim()) {
      order_code = generateOrderCode();
    }

    const items = Array.isArray(itemsRaw) ? itemsRaw : [];

    const sql = `
      INSERT INTO orders (order_code, customer_name, customer_phone, customer_address, items, total_amount, payment_method, slip_url, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
      RETURNING *;
    `;

    const result = await query(sql, [
      order_code.trim(),
      customer_name.trim(),
      customer_phone.trim(),
      customer_address.trim(),
      JSON.stringify(items),
      numericTotal,
      payment_method,
      slip_url,
    ]);

    // Decrement stock of ordered items
    for (const item of items) {
      if (item && typeof item === 'object' && 'id' in item && 'quantity' in item) {
        const prod = item as { id: number; quantity: number };
        if (prod.id && prod.quantity) {
          await query('UPDATE products SET stock = GREATEST(0, stock - $1) WHERE id = $2', [
            prod.quantity,
            prod.id,
          ]);
        }
      }
    }

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error: unknown) {
    console.error('Failed to create order:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการสร้างคำสั่งซื้อ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
