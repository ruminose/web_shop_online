'use client';

import React from 'react';
import { Sparkles, ShieldCheck, Truck, RefreshCw, ArrowRight, Heart } from 'lucide-react';

interface HeroProps {
  onExploreClick: () => void;
}

export default function Hero({ onExploreClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 bg-gradient-to-b from-emerald-50/60 via-[#f8faf8] to-[#fbfdfc]">
      {/* Background Animated Blobs */}
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-green-200/25 rounded-full blur-3xl pointer-events-none animate-float-slow" />

      <div className="container-nature relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Floating Organic Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold shadow-sm animate-float">
              <span className="flex h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>ธรรมชาติ 100% ปลอดสารพิษ เพื่อสุขภาพที่ยั่งยืน</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#163323] leading-[1.18]">
              คืนความสดชื่นให้ชีวิต <br />
              ด้วยผลิตภัณฑ์ <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600">ออร์แกนิคแท้</span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-900/70 max-w-2xl leading-relaxed">
              คัดสรรจากฟาร์มออร์แกนิคมาตรฐานสากล ทั้งชาสมุนไพรบำรุงสุขภาพ 
              สกินแคร์สูตรธรรมชาติ และต้นไม้ฟอกอากาศเพื่อบรรยากาศอันอบอุ่นในบ้านคุณ
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onExploreClick}
                className="btn-primary text-base px-7 py-3.5 shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/35 transition-all duration-300"
              >
                <span>เลือกซื้อสินค้าทั้งหมด</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#features"
                className="btn-secondary text-base px-6 py-3.5"
              >
                <span>เรียนรู้เกี่ยวกับเรา</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-emerald-100/80">
              <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 p-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-950">จัดส่งฟรี</p>
                  <p className="text-[11px] text-emerald-800/60">เมื่อสั่งซื้อครบ 500฿</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 p-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-950">ออร์แกนิค 100%</p>
                  <p className="text-[11px] text-emerald-800/60">มาตรฐานรับรอง</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 p-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-950">รับประกันความพอใจ</p>
                  <p className="text-[11px] text-emerald-800/60">เปลี่ยนคืนใน 7 วัน</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Visual Image & Floating Interactive Cards */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden shadow-2xl shadow-emerald-900/10 border-4 border-white">
              <img
                src="https://www.disthai.com/images/editor/Chamomile-Heals.png"
                alt="Green Aura Organic Showcase"
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating Card 1: Best Seller */}
            <div className="absolute -top-4 -left-4 sm:-left-6 glass-nature p-3.5 rounded-2xl shadow-xl shadow-emerald-900/5 animate-float border border-emerald-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                🌿
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-950">ชาคาโมมายล์ออร์แกนิค</p>
                <p className="text-[11px] text-emerald-700">★ 4.9 (128 รีวิว)</p>
              </div>
            </div>

            {/* Floating Card 2: Customer Satisfaction */}
            <div className="absolute -bottom-5 -right-4 sm:-right-6 glass-nature p-3.5 rounded-2xl shadow-xl shadow-emerald-900/5 animate-float-slow border border-emerald-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">ลูกค้าพึงพอใจ 99%</p>
                <p className="text-[11px] text-gray-500">กว่า 5,000+ ออเดอร์</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
