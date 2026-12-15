import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const result = await query('SELECT * FROM products WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'ไม่พบสินค้า' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error: unknown) {
    console.error('Error fetching product:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการดึงข้อมูลสินค้า';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const body = await request.json();

    const {
      name,
      description,
      price,
      original_price,
      category_id,
      category_name,
      stock,
      image_url,
      badge,
      rating,
      is_featured,
    } = body;

    if (name !== undefined && !name?.trim()) {
      return NextResponse.json({ error: 'ชื่อสินค้าต้องไม่เป็นค่าว่าง' }, { status: 400 });
    }

    if (price !== undefined) {
      const p = parseFloat(price);
      if (isNaN(p) || p <= 0) {
        return NextResponse.json({ error: 'ราคาต้องเป็นตัวเลขที่มากกว่า 0' }, { status: 400 });
      }
    }

    if (stock !== undefined) {
      const s = parseInt(String(stock), 10);
      if (isNaN(s) || s < 0) {
        return NextResponse.json({ error: 'จำนวนสต็อกต้องไม่ติดลบ' }, { status: 400 });
      }
    }

    if (original_price !== undefined && original_price !== null) {
      const op = parseFloat(original_price);
      if (isNaN(op) || op < 0) {
        return NextResponse.json({ error: 'ราคาเต็มต้องไม่ติดลบ' }, { status: 400 });
      }
    }

    const sql = `
      UPDATE products SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        original_price = $4,
        category_id = $5,
        category_name = COALESCE($6, category_name),
        stock = COALESCE($7, stock),
        image_url = COALESCE($8, image_url),
        badge = $9,
        rating = COALESCE($10, rating),
        is_featured = COALESCE($11, is_featured),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $12
      RETURNING *;
    `;

    const values = [
      name ? name.trim() : null,
      description,
      price !== undefined ? parseFloat(price) : null,
      original_price !== undefined ? (original_price ? parseFloat(original_price) : null) : null,
      category_id || null,
      category_name,
      stock !== undefined ? parseInt(String(stock), 10) : null,
      image_url,
      badge || null,
      rating,
      is_featured,
      id,
    ];

    const result = await query(sql, values);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'ไม่พบสินค้าที่จะแก้ไข' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error: unknown) {
    console.error('Error updating product:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการแก้ไขสินค้า';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const result = await query('DELETE FROM products WHERE id = $1 RETURNING *;', [id]);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'ไม่พบสินค้าที่ต้องการลบ' }, { status: 404 });
    }

    return NextResponse.json({ message: 'ลบสินค้าเรียบร้อยแล้ว', product: result.rows[0] });
  } catch (error: unknown) {
    console.error('Error deleting product:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการลบสินค้า';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
