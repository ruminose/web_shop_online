'use client';

import React from 'react';
import { CartItem } from '@/types';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
  onProceedCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const freeShippingThreshold = 500;
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 40;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-emerald-100 animate-fade-in">
          {/* Header */}
          <div className="p-5 border-b border-emerald-100 flex items-center justify-between bg-emerald-50/50">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">ตะกร้าสินค้าของคุณ</h2>
                <p className="text-xs text-emerald-700">({items.length} รายการ)</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-white rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free shipping bar */}
          <div className="bg-emerald-50/90 px-5 py-3 border-b border-emerald-100 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 font-semibold mb-1.5">
              <Truck className="w-4 h-4 text-emerald-600 animate-bounce" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  ซื้อเพิ่มอีก <span className="text-emerald-700 font-bold">฿{remainingForFreeShipping.toLocaleString()}</span> เพื่อรับส่งฟรี!
                </span>
              ) : (
                <span className="text-emerald-700 font-bold">🎉 ยินดีด้วย! คุณได้รับสิทธิ์จัดส่งฟรีทั่วไทย</span>
              )}
            </div>
            <div className="w-full bg-emerald-200/60 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-emerald-50 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4 animate-float">
                  <ShoppingBag className="w-10 h-10 stroke-1" />
                </div>
                <h3 className="text-base font-bold text-gray-800 mb-1">ยังไม่มีสินค้าในตะกร้า</h3>
                <p className="text-xs text-gray-500 mb-6">เลือกช้อปสินค้าธรรมชาติและออร์แกนิคคุณภาพดีได้เลย</p>
                <button
                  onClick={onClose}
                  className="btn-primary text-sm py-2 px-5"
                >
                  เลือกดูสินค้า
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="pt-4 first:pt-0 flex gap-3.5">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-emerald-50 shrink-0 border border-emerald-100">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm text-gray-900 line-clamp-1">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-gray-400 hover:text-red-500 p-0.5 transition-colors"
                          title="ลบรายการ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs font-bold text-emerald-700 mt-0.5">
                        ฿{Number(item.price).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-emerald-200 rounded-full bg-emerald-50/50">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 text-emerald-800 hover:text-emerald-950 transition-colors"
                          aria-label="ลดจำนวน"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="p-1.5 text-emerald-800 hover:text-emerald-950 disabled:opacity-30 transition-colors"
                          aria-label="เพิ่มจำนวน"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-xs font-extrabold text-gray-900">
                        ฿{(Number(item.price) * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-emerald-100 bg-emerald-50/30 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>ยอดรวมสินค้า</span>
                  <span>฿{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>ค่าจัดส่ง</span>
                  <span>{shippingFee === 0 ? <span className="text-emerald-600 font-bold">ฟรี</span> : `฿${shippingFee}`}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-gray-900 pt-2 border-t border-emerald-100">
                  <span>ยอดชำระสุทธิ</span>
                  <span className="text-emerald-700 text-lg">฿{total.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={onProceedCheckout}
                className="w-full btn-primary text-base py-3.5 shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
              >
                <span>ถัดไป (กรอกที่อยู่จัดส่ง)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
