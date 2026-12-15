'use client';

import React, { useState } from 'react';
import { Product } from '@/types';
import { X, Star, ShoppingBag, ShieldCheck, Truck, RefreshCw, Plus, Minus } from 'lucide-react';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function QuickViewModal({
  product,
  onClose,
  onAddToCart,
}: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 animate-fade-in">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-gray-500 hover:text-gray-900 shadow-sm hover:scale-105 transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid md:grid-cols-2">
            {/* Image */}
            <div className="relative aspect-square md:aspect-auto bg-emerald-50">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <div className="absolute top-4 left-4">
                  <span className="badge-eco shadow-md">{product.badge}</span>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-6 md:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
                  {product.category_name || 'หมวดหมู่ทั่วไป'}
                </p>

                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                  {product.name}
                </h3>

                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center text-amber-500 text-sm font-bold">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400 mr-1" />
                    <span>{product.rating || '5.0'}</span>
                  </div>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">
                    {product.reviews_count || 12} รีวิวจากลูกค้าจริง
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-2xl font-extrabold text-emerald-700">
                    ฿{Number(product.price).toLocaleString()}
                  </span>
                  {product.original_price && Number(product.original_price) > Number(product.price) && (
                    <span className="text-sm text-gray-400 line-through">
                      ฿{Number(product.original_price).toLocaleString()}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                  {product.description}
                </p>

                {/* Stock info */}
                <div className="mb-6">
                  <span className="text-xs font-semibold text-gray-700">สถานะสต็อก: </span>
                  {isOutOfStock ? (
                    <span className="text-xs font-bold text-red-600">สินค้าหมดชั่วคราว</span>
                  ) : (
                    <span className="text-xs font-bold text-emerald-600">
                      มีสินค้าพร้อมส่ง ({product.stock} ชิ้น)
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity and Cart Button */}
              <div className="space-y-4 pt-4 border-t border-emerald-100">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-medium text-gray-700">จำนวน:</span>
                  <div className="flex items-center border border-emerald-200 rounded-full bg-emerald-50/50">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 text-emerald-800 hover:text-emerald-950"
                      disabled={quantity <= 1 || isOutOfStock}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-gray-800">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="p-2 text-emerald-800 hover:text-emerald-950"
                      disabled={quantity >= product.stock || isOutOfStock}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                  className={`w-full btn-primary py-3 text-sm flex items-center justify-center gap-2 ${
                    isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-400 shadow-none' : ''
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'สินค้าหมด' : `เพิ่มลงตะกร้า • ฿${(Number(product.price) * quantity).toLocaleString()}`}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
