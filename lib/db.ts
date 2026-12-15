import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const connectionString =
  process.env.DATABASE_URL || 'postgresql://postgres:1234@localhost:5432/db_for_next';

const pool = new Pool({
  connectionString,
});

let isInitialized = false;

export async function query(text: string, params?: unknown[]) {
  if (!isInitialized) {
    await initDatabase();
  }
  return pool.query(text, params);
}

export async function initDatabase() {
  if (isInitialized) return;
  try {
    // 1. Create categories table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        icon VARCHAR(50) DEFAULT 'leaf',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Create products table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL,
        original_price NUMERIC(10, 2),
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        category_name VARCHAR(100),
        stock INTEGER NOT NULL DEFAULT 10,
        image_url TEXT NOT NULL,
        badge VARCHAR(50),
        rating NUMERIC(3, 1) DEFAULT 4.9,
        reviews_count INTEGER DEFAULT 25,
        is_featured BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Create orders table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_code VARCHAR(100),
        customer_name VARCHAR(150) NOT NULL,
        customer_phone VARCHAR(50) NOT NULL,
        customer_address TEXT NOT NULL,
        items JSONB NOT NULL,
        total_amount NUMERIC(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(50) DEFAULT 'promptpay',
        slip_url TEXT,
        status_note TEXT,
        shipped_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure slip_url, order_code, status_note, and shipped_at columns exist if table already existed
    await pool.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS slip_url TEXT;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_code VARCHAR(100);
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS status_note TEXT;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipped_at TIMESTAMP;
    `);

    // 4. Create admin_users table for backend access control
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(50) DEFAULT 'admin',
        reset_token VARCHAR(255),
        reset_token_expires TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed default admin user (id: admin, password: 1234)
    const adminCheck = await pool.query("SELECT COUNT(*) FROM admin_users WHERE username = 'admin'");
    if (parseInt(adminCheck.rows[0].count) === 0) {
      const defaultPasswordHash = bcrypt.hashSync('1234', 10);
      await pool.query(
        `
        INSERT INTO admin_users (username, password_hash, email, name, role)
        VALUES ($1, $2, $3, $4, $5);
      `,
        [
          'admin',
          defaultPasswordHash,
          'admin@greenaura-shop.com',
          'ผู้ดูแลระบบหลัก (Super Admin)',
          'superadmin',
        ]
      );
      console.log('Default admin seeded (username: admin, password: 1234)');
    }

    // Seed default categories if empty
    const catCheck = await pool.query('SELECT COUNT(*) FROM categories');
    if (parseInt(catCheck.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO categories (name, slug, icon) VALUES
        ('ชา & เครื่องดื่มสมุนไพร', 'herbal-tea', 'coffee'),
        ('สกินแคร์ธรรมชาติ', 'natural-skincare', 'sparkles'),
        ('อโรมาเธอราพี & เทียนหอม', 'aromatherapy', 'wind'),
        ('ต้นไม้ตกแต่ง & มินิมอล', 'indoor-plants', 'flower'),
        ('อาหาร & วัตถุดิบออร์แกนิค', 'organic-food', 'apple');
      `);
    }

    // Seed default products if empty
    const prodCheck = await pool.query('SELECT COUNT(*) FROM products');
    if (parseInt(prodCheck.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO products (name, slug, description, price, original_price, category_id, category_name, stock, image_url, badge, rating, reviews_count, is_featured) VALUES
        ('ชาคาโมมายล์ออร์แกนิค คัดยอดอ่อน', 'chamomile-organic-tea', 'ชาดอกคาโมมายล์บริสุทธิ์ 100% ปราศจากคาเฟอีน ช่วยผ่อนคลาย คลายความเครียด และช่วยให้นอนหลับสบายยิ่งขึ้น บรรจุในถุงชาเยื่อธรรมชาติย่อยสลายได้', 280.00, 350.00, 1, 'ชา & เครื่องดื่มสมุนไพร', 45, 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80', 'ขายดี', 4.9, 128, true),
        ('เซรั่มน้ำมันทีทรี & โรสแมรี่ บริสุทธิ์', 'tea-tree-rosemary-serum', 'เซรั่มฟื้นบำรุงผิวสูตรอ่อนโยน สกัดจากใบทีทรีและโรสแมรี่ออร์แกนิค ช่วยปลอบประโลมผิว ลดรอยแดง และควบคุมความมันส่วนเกินอย่างเป็นธรรมชาติ', 590.00, 690.00, 2, 'สกินแคร์ธรรมชาติ', 20, 'https://images.unsplash.com/photo-1608248597359-545a90945598?auto=format&fit=crop&w=800&q=80', 'ออร์แกนิค 100%', 5.0, 84, true),
        ('เทียนหอมไขถั่วเหลือง กลิ่นป่ายามเช้า (Morning Pine)', 'morning-pine-soy-candle', 'เทียนหอมทำจากไขถั่วเหลืองธรรมชาติ 100% ไส้เทียนฝ้ายไร้สารตะกั่ว หอมสดชื่นด้วยกลิ่นใบสน ยูคาลิปตัส และซีดาร์วูด สร้างบรรยากาศผ่อนคลาย', 380.00, 450.00, 3, 'อโรมาเธอราพี & เทียนหอม', 32, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80', 'มาใหม่', 4.8, 42, true),
        ('ต้นมอนสเตอร่าด่าง (Monstera Deliciosa)', 'monstera-deliciosa', 'ต้นไม้ฟอกอากาศยอดนิยม ฟอร์มใบสวยงาม พร้อมกระถางเซรามิกเคลือบดินเผาสีเขียวมัทฉะ ปลูกง่าย ดูแลสะดวก เพิ่มพื้นที่สีเขียวให้บ้าน', 490.00, 590.00, 4, 'ต้นไม้ตกแต่ง & มินิมอล', 15, 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80', 'ยอดนิยม', 4.9, 95, true),
        ('น้ำผึ้งป่าเดือนห้าอินทรีย์แท้ 100%', 'pure-wild-honey', 'น้ำผึ้งป่าธรรมชาติจากเกสรดอกไม้นานาพันธุ์ รสหวานละมุน อุดมไปด้วยสารต้านอนุมูลอิสระ ไม่ผ่านกรรมวิธีความร้อนสูง คงคุณค่าสารอาหารครบถ้วน', 320.00, 390.00, 5, 'อาหาร & วัตถุดิบออร์แกนิค', 50, 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80', 'แนะนำ', 5.0, 160, true),
        ('สบู่ก้อนโฮมเมด ว่านหางจระเข้ & น้ำมันมะพร้าว', 'aloe-coconut-soap', 'สบู่ก้อนสกัดเย็นจากว่านหางจระเข้สดและน้ำมันมะพร้าวออร์แกนิค ฟองเนียนนุ่ม ชุ่มชื้น ไม่แห้งตึง ปราศจากสารซัลเฟตและน้ำหอมสังเคราะห์', 120.00, 150.00, 2, 'สกินแคร์ธรรมชาติ', 60, 'https://images.unsplash.com/photo-1607006314177-3e1140026e3c?auto=format&fit=crop&w=800&q=80', 'ราคาพิเศษ', 4.7, 53, true);
      `);
    }

    isInitialized = true;
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

export default pool;
