import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const category = searchParams.get('category');
    const sort = searchParams.get('sort');

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params: unknown[] = [];
    let paramIndex = 1;

    if (q) {
      sql += ` AND (name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      params.push(`%${q}%`);
      paramIndex++;
    }

    if (category && category !== 'all') {
      sql += ` AND (category_id = $${paramIndex} OR category_name = $${paramIndex})`;
      params.push(isNaN(Number(category)) ? category : Number(category));
      paramIndex++;
    }

    if (sort === 'price_asc') {
      sql += ' ORDER BY price ASC';
    } else if (sort === 'price_desc') {
      sql += ' ORDER BY price DESC';
    } else if (sort === 'rating') {
      sql += ' ORDER BY rating DESC';
    } else {
      sql += ' ORDER BY id DESC';
    }

    const result = await query(sql, params);
    return NextResponse.json(result.rows);
  } catch (error: unknown) {
    console.error('Failed to get products:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการดึงข้อมูลสินค้า';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      slug,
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

    const numericPrice = parseFloat(price);
    const numericStock = parseInt(String(stock ?? 0), 10);

    if (!name?.trim() || isNaN(numericPrice) || numericPrice <= 0) {
      return NextResponse.json(
        { error: 'ชื่อสินค้าเป็นข้อมูลที่จำเป็น และราคาต้องเป็นตัวเลขที่มากกว่า 0' },
        { status: 400 }
      );
    }

    if (isNaN(numericStock) || numericStock < 0) {
      return NextResponse.json(
        { error: 'จำนวนสต็อกต้องเป็นตัวเลขที่ไม่ติดลบ' },
        { status: 400 }
      );
    }

    if (original_price && (isNaN(parseFloat(original_price)) || parseFloat(original_price) < 0)) {
      return NextResponse.json(
        { error: 'ราคาเต็มต้องเป็นตัวเลขที่ไม่ติดลบ' },
        { status: 400 }
      );
    }

    // Generate unique slug if not provided
    const productSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^\wก-๙\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-') + `-${Date.now()}`;

    const sql = `
      INSERT INTO products (
        name, slug, description, price, original_price,
        category_id, category_name, stock, image_url,
        badge, rating, is_featured, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)
      RETURNING *;
    `;

    const values = [
      name.trim(),
      productSlug,
      description || '',
      numericPrice,
      original_price ? parseFloat(original_price) : null,
      category_id || null,
      category_name || '',
      numericStock,
      image_url || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
      badge || null,
      rating ?? 5.0,
      is_featured ?? true,
    ];

    const result = await query(sql, values);
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error: unknown) {
    console.error('Failed to create product:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการสร้างสินค้า';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
