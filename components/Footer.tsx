'use client';

import React from 'react';
import Link from 'next/link';
import { Leaf, Heart, Mail, Phone, MapPin, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-emerald-950 text-white pt-16 pb-12 border-t border-emerald-900 mt-20">
      <div className="container-nature">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-emerald-900/60">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
                <Leaf className="w-5 h-5 animate-leaf" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Green<span className="text-emerald-400">Aura</span>
              </span>
            </div>
            <p className="text-xs text-emerald-200/70 leading-relaxed">
              แหล่งรวมผลิตภัณฑ์ออร์แกนิค คัดสรรจากธรรมชาติ เพื่อการดูแลสุขภาพและสิ่งแวดล้อมอย่างยั่งยืน
            </p>
            <div className="flex items-center gap-3 text-xs text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>รับประกันสินค้าธรรมชาติแท้ 100%</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wider">หมวดหมู่สินค้า</h4>
            <ul className="space-y-2 text-xs text-emerald-200/80">
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">ชา & เครื่องดื่มสมุนไพร</a></li>
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">สกินแคร์สูตรธรรมชาติ</a></li>
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">อโรมาเธอราพี & เทียนหอม</a></li>
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">ต้นไม้ตกแต่ง & มินิมอล</a></li>
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">อาหาร & วัตถุดิบอินทรีย์</a></li>
            </ul>
          </div>

          {/* Customer Service & Policies */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wider">บริการและช่วยเหลือ</h4>
            <ul className="space-y-2 text-xs text-emerald-200/80">
              <li><span className="text-emerald-300">✓ จัดส่งฟรีเมื่อสั่งครบ 500฿</span></li>
              <li><span className="text-emerald-300">✓ รับประกันคืนเงินใน 7 วัน</span></li>
              <li><span className="text-emerald-300">✓ ผลิตภัณฑ์ออร์แกนิคมาตรฐานสากล</span></li>
              <li><span className="text-emerald-300">✓ บรรจุภัณฑ์ย่อยสลายได้ 100%</span></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wider">ติดต่อเรา</h4>
            <div className="space-y-2.5 text-xs text-emerald-200/80">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>GreenAura Organic Studio, Bangkok</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>02-123-4567, 089-999-9999</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>contact@greenaura-shop.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-400/60 gap-4">
          <p>© {new Date().getFullYear()} GreenAura Organic Store. สงวนลิขสิทธิ์ทุกประการ</p>
          <div className="flex items-center gap-2">
            <span>โทนขาวเขียวอ่อนธรรมชาติ</span>
            <span>•</span>
            <span>Database: PostgreSQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
