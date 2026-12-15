import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST() {
  try {
    await query('DELETE FROM products');
    await query('DELETE FROM categories');

    await query(`
      INSERT INTO categories (id, name, slug, icon) VALUES
      (1, 'ชา & เครื่องดื่มสมุนไพร', 'herbal-tea', 'coffee'),
      (2, 'สกินแคร์ธรรมชาติ', 'natural-skincare', 'sparkles'),
      (3, 'อโรมาเธอราพี & เทียนหอม', 'aromatherapy', 'wind'),
      (4, 'ต้นไม้ตกแต่ง & มินิมอล', 'indoor-plants', 'flower'),
      (5, 'อาหาร & วัตถุดิบออร์แกนิค', 'organic-food', 'apple');
    `);

    await query(`
      INSERT INTO products (name, slug, description, price, original_price, category_id, category_name, stock, image_url, badge, rating, reviews_count, is_featured) VALUES
      ('ชาคาโมมายล์ออร์แกนิค คัดยอดอ่อน', 'chamomile-organic-tea', 'ชาดอกคาโมมายล์บริสุทธิ์ 100% ปราศจากคาเฟอีน ช่วยผ่อนคลาย คลายความเครียด และช่วยให้นอนหลับสบายยิ่งขึ้น บรรจุในถุงชาเยื่อธรรมชาติย่อยสลายได้', 280.00, 350.00, 1, 'ชา & เครื่องดื่มสมุนไพร', 45, 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80', 'ขายดี', 4.9, 128, true),
      ('เซรั่มน้ำมันทีทรี & โรสแมรี่ บริสุทธิ์', 'tea-tree-rosemary-serum', 'เซรั่มฟื้นบำรุงผิวสูตรอ่อนโยน สกัดจากใบทีทรีและโรสแมรี่ออร์แกนิค ช่วยปลอบประโลมผิว ลดรอยแดง และควบคุมความมันส่วนเกินอย่างเป็นธรรมชาติ', 590.00, 690.00, 2, 'สกินแคร์ธรรมชาติ', 20, 'https://images.unsplash.com/photo-1608248597359-545a90945598?auto=format&fit=crop&w=800&q=80', 'ออร์แกนิค 100%', 5.0, 84, true),
      ('เทียนหอมไขถั่วเหลือง กลิ่นป่ายามเช้า (Morning Pine)', 'morning-pine-soy-candle', 'เทียนหอมทำจากไขถั่วเหลืองธรรมชาติ 100% ไส้เทียนฝ้ายไร้สารตะกั่ว หอมสดชื่นด้วยกลิ่นใบสน ยูคาลิปตัส และซีดาร์วูด สร้างบรรยากาศผ่อนคลาย', 380.00, 450.00, 3, 'อโรมาเธอราพี & เทียนหอม', 32, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80', 'มาใหม่', 4.8, 42, true),
      ('ต้นมอนสเตอร่าด่าง (Monstera Deliciosa)', 'monstera-deliciosa', 'ต้นไม้ฟอกอากาศยอดนิยม ฟอร์มใบสวยงาม พร้อมกระถางเซรามิกเคลือบดินเผาสีเขียวมัทฉะ ปลูกง่าย ดูแลสะดวก เพิ่มพื้นที่สีเขียวให้บ้าน', 490.00, 590.00, 4, 'ต้นไม้ตกแต่ง & มินิมอล', 15, 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80', 'ยอดนิยม', 4.9, 95, true),
      ('น้ำผึ้งป่าเดือนห้าอินทรีย์แท้ 100%', 'pure-wild-honey', 'น้ำผึ้งป่าธรรมชาติจากเกสรดอกไม้นานาพันธุ์ รสหวานละมุน อุดมไปด้วยสารต้านอนุมูลอิสระ ไม่ผ่านกรรมวิธีความร้อนสูง คงคุณค่าสารอาหารครบถ้วน', 320.00, 390.00, 5, 'อาหาร & วัตถุดิบออร์แกนิค', 50, 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80', 'แนะนำ', 5.0, 160, true),
      ('สบู่ก้อนโฮมเมด ว่านหางจระเข้ & น้ำมันมะพร้าว', 'aloe-coconut-soap', 'สบู่ก้อนสกัดเย็นจากว่านหางจระเข้สดและน้ำมันมะพร้าวออร์แกนิค ฟองเนียนนุ่ม ชุ่มชื้น ไม่แห้งตึง ปราศจากสารซัลเฟตและน้ำหอมสังเคราะห์', 120.00, 150.00, 2, 'สกินแคร์ธรรมชาติ', 60, 'https://images.unsplash.com/photo-1607006314177-3e1140026e3c?auto=format&fit=crop&w=800&q=80', 'ราคาพิเศษ', 4.7, 53, true);
    `);

    return NextResponse.json({ message: 'รีเซ็ตข้อมูลตัวอย่างเรียบร้อยแล้ว' });
  } catch (error: unknown) {
    console.error('Failed to reset demo data:', error);
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการรีเซ็ตข้อมูล';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
