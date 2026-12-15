'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, Leaf, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { Order } from '@/types';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onTrackOrder: (order: Order) => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  onTrackOrder,
}: NavbarProps) {
  const [orderCodeInput, setOrderCodeInput] = useState('');
  const [searching, setSearching] = useState(false);

  const handleSearchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderCodeInput.trim();
    if (!trimmed) {
      Swal.fire({
        title: 'รหัสคำสั่งซื้อผิด',
        text: 'กรุณากรอกเลขรหัสคำสั่งซื้อ เช่น DH0811-KUC2',
        icon: 'warning',
        confirmButtonColor: '#059669',
        confirmButtonText: 'ตกลง',
        customClass: {
          popup: 'rounded-3xl border border-emerald-100 shadow-2xl font-sans',
          confirmButton: 'rounded-xl font-bold px-5 py-2.5',
        },
      });
      return;
    }

    setSearching(true);
    try {
      const res = await fetch(`/api/orders?code=${encodeURIComponent(trimmed)}`);
      if (!res.ok) {
        Swal.fire({
          title: 'รหัสคำสั่งซื้อผิด',
          text: 'ไม่พบข้อมูลคำสั่งซื้อในระบบ กรุณาตรวจสอบรหัสคำสั่งซื้ออีกครั้ง',
          icon: 'error',
          confirmButtonColor: '#059669',
          confirmButtonText: 'ตกลง',
          customClass: {
            popup: 'rounded-3xl border border-emerald-100 shadow-2xl font-sans',
            confirmButton: 'rounded-xl font-bold px-5 py-2.5',
          },
        });
        return;
      }

      const orderData: Order = await res.json();
      onTrackOrder(orderData);
    } catch (err: unknown) {
      console.error('Track order error:', err);
      Swal.fire({
        title: 'รหัสคำสั่งซื้อผิด',
        text: 'ไม่พบข้อมูลคำสั่งซื้อในระบบ กรุณาตรวจสอบรหัสคำสั่งซื้ออีกครั้ง',
        icon: 'error',
        confirmButtonColor: '#059669',
        confirmButtonText: 'ตกลง',
        customClass: {
          popup: 'rounded-3xl border border-emerald-100 shadow-2xl font-sans',
          confirmButton: 'rounded-xl font-bold px-5 py-2.5',
        },
      });
    } finally {
      setSearching(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nature border-b border-emerald-100 transition-all duration-300">
      <div className="container-nature">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
              <Leaf className="w-6 h-6 animate-leaf" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-emerald-950 flex items-center gap-1">
                Green<span className="text-emerald-600">Aura</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              </span>
              <p className="text-[11px] font-medium text-emerald-700/70">Organic & Natural Store</p>
            </div>
          </Link>

          {/* Search bar (desktop): ค้นหารหัสคำสั่งซื้อ */}
          <div className="hidden md:flex flex-1 max-w-lg mx-4">
            <form onSubmit={handleSearchOrder} className="relative w-full">
              <input
                type="text"
                placeholder="กรุณากรอกเลขรหัสคำสั่งซื้อ"
                value={orderCodeInput}
                onChange={(e) => setOrderCodeInput(e.target.value)}
                className="input-nature pl-10 pr-24 py-2.5 text-xs sm:text-sm rounded-full bg-white/90 focus:bg-white border-emerald-200 focus:border-emerald-500 shadow-xs"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600/70" />
              <button
                type="submit"
                disabled={searching}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full text-xs font-semibold flex items-center gap-1 transition-colors shadow-2xs disabled:opacity-50"
              >
                {searching ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <span>ค้นหา</span>
                )}
              </button>
            </form>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 sm:p-3 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-all duration-200 hover:scale-105 active:scale-95 border border-emerald-200/60"
              aria-label="ตะกร้าสินค้า"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-emerald-600 to-green-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile search input: ค้นหารหัสคำสั่งซื้อ */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearchOrder} className="relative w-full">
            <input
              type="text"
              placeholder="กรุณากรอกเลขรหัสคำสั่งซื้อ"
              value={orderCodeInput}
              onChange={(e) => setOrderCodeInput(e.target.value)}
              className="input-nature pl-10 pr-20 py-2 text-xs rounded-full bg-white/95 border-emerald-200 shadow-xs"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600/70" />
            <button
              type="submit"
              disabled={searching}
              className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-50"
            >
              {searching ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <span>ค้นหา</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
