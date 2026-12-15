'use client';

import React from 'react';
import { Product } from '@/types';
import { ShoppingBag, Star, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export default function ProductCard({
  product,
  onAddToCart,
  onQuickView,
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="card-nature-hover group flex flex-col h-full overflow-hidden bg-white">
      {/* Product Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-emerald-50/50">
        <img
          src={product.image_url}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:scale-108 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badge && (
            <span
              className={
                product.badge === 'ขายดี' || product.badge === 'ลดราคา'
                  ? 'badge-warm shadow-sm'
                  : 'badge-eco shadow-sm'
              }
            >
              {product.badge}
            </span>
          )}
          {isLowStock && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              เหลือ {product.stock} ชิ้น
            </span>
          )}
          {isOutOfStock && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
              สินค้าหมด
            </span>
          )}
        </div>

        {/* Quick View Button Hover Overlay */}
        <div className="absolute inset-0 bg-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <button
            onClick={() => onQuickView(product)}
            className="p-2.5 rounded-full bg-white text-emerald-800 hover:bg-emerald-600 hover:text-white shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
            title="ดูรายละเอียดสินค้า"
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        {/* Category & Rating */}
        <div className="flex items-center justify-between text-xs text-emerald-800/70 mb-1.5">
          <span className="font-medium text-emerald-700 truncate max-w-[140px]">
            {product.category_name || 'หมวดหมู่ทั่วไป'}
          </span>
          <div className="flex items-center gap-1 text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating || '5.0'}</span>
          </div>
        </div>

        {/* Product Title */}
        <h3
          onClick={() => onQuickView(product)}
          className="font-bold text-gray-900 group-hover:text-emerald-700 transition-colors line-clamp-2 text-sm sm:text-base cursor-pointer mb-2"
          title={product.name}
        >
          {product.name}
        </h3>

        {/* Description snippet */}
        <p className="text-xs text-gray-500 line-clamp-2 mb-4 flex-1">
          {product.description || 'สินค้าธรรมชาติคุณภาพสูง คัดสรรอย่างพิถีพิถัน'}
        </p>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between pt-3 border-t border-emerald-50 mt-auto">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg sm:text-xl font-extrabold text-emerald-700">
                ฿{Number(product.price).toLocaleString()}
              </span>
              {product.original_price && Number(product.original_price) > Number(product.price) && (
                <span className="text-xs text-gray-400 line-through">
                  ฿{Number(product.original_price).toLocaleString()}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`btn-primary py-2 px-3.5 text-xs sm:text-sm ${
              isOutOfStock
                ? 'opacity-50 cursor-not-allowed bg-gray-400 shadow-none'
                : 'hover:scale-105 active:scale-95'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">ใส่ตะกร้า</span>
          </button>
        </div>
      </div>
    </div>
  );
}
