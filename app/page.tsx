'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import ProductCard from '@/components/ProductCard';
import CartDrawer from '@/components/CartDrawer';
import QuickViewModal from '@/components/QuickViewModal';
import CheckoutModal from '@/components/CheckoutModal';
import OrderTrackModal from '@/components/OrderTrackModal';
import Footer from '@/components/Footer';
import { Product, Category, CartItem, Order } from '@/types';
import {
  Sparkles,
  SlidersHorizontal,
  Leaf,
  Heart,
  ShieldCheck,
  Check,
  Package,
} from 'lucide-react';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Order Tracking Modal States
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [isOrderTrackOpen, setIsOrderTrackOpen] = useState(false);
  const [trackModalMode, setTrackModalMode] = useState<'success_reminder' | 'tracking'>('tracking');

  const handleOpenOrderTrack = (order: Order, mode: 'success_reminder' | 'tracking' = 'tracking') => {
    setTrackingOrder(order);
    setTrackModalMode(mode);
    setIsOrderTrackOpen(true);
  };

  // Load products when search, category or sort changes
  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (searchQuery) params.append('q', searchQuery);
        if (selectedCategory !== 'all') params.append('category', selectedCategory);
        if (sortBy !== 'default') params.append('sort', sortBy);

        const res = await fetch(`/api/products?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setProducts(data);
          }
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedCategory, sortBy]);

  // Load categories once on mount
  useEffect(() => {
    let ignore = false;
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setCategories(data);
          }
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    fetchCategories();
    return () => {
      ignore = true;
    };
  }, []);

  // Load cart from localStorage once on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem('greenaura_cart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Save cart to localStorage
  const updateCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('greenaura_cart', JSON.stringify(newCart));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleAddToCart = (product: Product, quantity: number = 1) => {
    const existingIndex = cart.findIndex((item) => item.id === product.id);
    let updatedCart: CartItem[];

    if (existingIndex > -1) {
      updatedCart = [...cart];
      const newQty = updatedCart[existingIndex].quantity + quantity;
      if (newQty > product.stock) {
        showToast(`มีสินค้าพร้อมส่งสูงสุดเพียง ${product.stock} ชิ้น`);
        return;
      }
      updatedCart[existingIndex].quantity = newQty;
    } else {
      updatedCart = [...cart, { ...product, quantity }];
    }

    updateCart(updatedCart);
    showToast(`เพิ่ม "${product.name}" ลงตะกร้าเรียบร้อยแล้ว 🌱`);
  };

  const handleUpdateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(id);
      return;
    }
    const updated = cart.map((item) =>
      item.id === id ? { ...item, quantity } : item
    );
    updateCart(updated);
  };

  const handleRemoveItem = (id: number) => {
    const updated = cart.filter((item) => item.id !== id);
    updateCart(updated);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToProducts = () => {
    const el = document.getElementById('products');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfdfc]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 glass-nature px-5 py-3.5 rounded-2xl shadow-xl shadow-emerald-950/10 border border-emerald-300 text-emerald-950 text-xs sm:text-sm font-semibold flex items-center gap-3 animate-fade-in">
          <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Alert */}
      <div className="bg-gradient-to-r from-emerald-800 via-green-700 to-emerald-800 text-white text-[11px] sm:text-xs py-2 px-4 text-center font-medium">
        <div className="container-nature flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
          <span>โปรโมชั่นพิเศษต้อนรับฤดูกาล: ส่งฟรีทั่วประเทศเมื่อสั่งซื้อครบ 500 บาทขึ้นไป!</span>
        </div>
      </div>

      {/* Navbar */}
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onTrackOrder={(order) => handleOpenOrderTrack(order, 'tracking')}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero onExploreClick={scrollToProducts} />

        {/* Categories Section */}
        <section id="products" className="py-12 bg-white border-y border-emerald-100/60">
          <div className="container-nature">
            <div className="text-center max-w-xl mx-auto mb-8 space-y-2">
              <span className="badge-eco">หมวดหมู่สินค้าธรรมชาติ</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                เลือกซื้อตามหมวดหมู่ที่คุณสนใจ
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                สินค้าออร์แกนิคบริสุทธิ์ ไร้สารเคมี ปลอดภัยต่อสุขภาพและสิ่งแวดล้อม
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  selectedCategory === 'all'
                    ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                ทั้งหมด
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(String(cat.id))}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    selectedCategory === String(cat.id)
                      ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                      : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Search and Sort Toolbar */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
              <div className="text-xs text-emerald-900 font-medium">
                พบสินค้าทั้งหมด <span className="font-bold text-emerald-700">{products.length}</span> รายการ
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-xs text-gray-600 font-medium">เรียงตาม:</span>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-nature py-1.5 px-3 text-xs w-auto rounded-xl bg-white"
                >
                  <option value="default">ล่าสุด (Default)</option>
                  <option value="price_asc">ราคา: ต่ำ - สูง</option>
                  <option value="price_desc">ราคา: สูง - ต่ำ</option>
                  <option value="rating">คะแนนรีวิวสูงสุด</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="mt-8">
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="card-nature p-4 h-80 animate-pulse flex flex-col justify-between"
                    >
                      <div className="w-full h-44 bg-emerald-100/50 rounded-xl mb-4" />
                      <div className="h-4 bg-emerald-100/50 rounded w-3/4 mb-2" />
                      <div className="h-3 bg-emerald-100/50 rounded w-1/2 mb-4" />
                      <div className="h-8 bg-emerald-100/50 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-16 card-nature bg-white">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                    <Package className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-gray-800">ไม่พบสินค้าในเงื่อนไขนี้</h3>
                  <p className="text-xs text-gray-500 mt-1 mb-4">
                    ลองเปลี่ยนคำค้นหา หรือเลือกหมวดหมู่อื่น
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                      setSortBy('default');
                    }}
                    className="btn-secondary text-xs"
                  >
                    ล้างตัวกรองทั้งหมด
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      onQuickView={setQuickViewProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Special Banner Promo */}
        <section className="py-14 bg-gradient-to-tr from-emerald-900 via-green-800 to-emerald-950 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-600/20 blur-3xl" />
          <div className="container-nature relative z-10">
            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-8 space-y-4 text-center md:text-left">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-200 text-xs font-semibold border border-emerald-700">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  สูตรธรรมชาติเพื่อคุณ
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  ปลูกด้วยใจ ใส่ใจทุกหยด คัดเกรดออร์แกนิคสูงสุด
                </h3>
                <p className="text-xs sm:text-sm text-emerald-200/80 max-w-xl leading-relaxed">
                  เราเชื่อมั่นว่าธรรมชาติคือคำตอบที่ดีที่สุดสำหรับสุขภาพ GreenAura จึงคัดเลือกผลผลิตจากเกษตรกรไทย 
                  ไม่ใช้ยาฆ่าแมลง ไม่แต่งกลิ่นสังเคราะห์ 100%
                </p>
                <div className="pt-2 flex flex-wrap gap-4 justify-center md:justify-start">
                  <button
                    onClick={scrollToProducts}
                    className="btn-primary bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-6 py-3 text-xs sm:text-sm shadow-md"
                  >
                    เริ่มช้อปปิ้งเลย
                  </button>
                </div>
              </div>

              <div className="md:col-span-4 flex justify-center">
                <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl bg-emerald-800/40 border-2 border-emerald-500/30 p-6 flex flex-col items-center justify-center text-center shadow-2xl animate-float">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-emerald-950 flex items-center justify-center font-extrabold text-2xl mb-3 shadow-lg">
                    100%
                  </div>
                  <p className="font-bold text-sm text-white">Pure Organic Guaranteed</p>
                  <p className="text-[11px] text-emerald-300 mt-1">ใบรับรองอินทรีย์แท้</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why choose us features */}
        <section id="features" className="py-16 bg-[#f8faf8]">
          <div className="container-nature">
            <div className="text-center max-w-lg mx-auto mb-12 space-y-2">
              <span className="badge-eco">หัวใจของ GreenAura</span>
              <h3 className="text-2xl font-bold text-gray-900">ทำไมใครๆ ถึงเลือกซื้อกับเรา</h3>
              <p className="text-xs sm:text-sm text-gray-500">
                เรามุ่งมั่นสร้างสรรค์สุขภาพที่ดีควบคู่กับการรักษาสิ่งแวดล้อม
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card-nature p-6 text-center space-y-3 bg-white">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto animate-leaf">
                  <Leaf className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-gray-900">วัตถุดิบแท้จากฟาร์มออร์แกนิค</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  ส่งตรงจากเกษตรกรในท้องถิ่น ไม่ผ่านคนกลาง ปลูกด้วยวิถีอินทรีย์ ไร้สารเคมีเจือปน
                </p>
              </div>

              <div className="card-nature p-6 text-center space-y-3 bg-white">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-gray-900">มาตรฐานความปลอดภัยสูงสุด</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  ตรวจสอบทุกขั้นตอน มีอย. และใบรับรองมาตรฐานออร์แกนิคระดับสากล ปลอดภัยต่อทุกคน
                </p>
              </div>

              <div className="card-nature p-6 text-center space-y-3 bg-white">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto animate-float">
                  <Heart className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-gray-900">บรรจุภัณฑ์ย่อยสลายได้ 100%</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  เป็นมิตรต่อโลก ด้วยกล่องกระดาษรีไซเคิลและถุงเยื่อธรรมชาติที่ย่อยสลายตามธรรมชาติได้
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        onOrderSuccess={() => {
          updateCart([]);
        }}
        onFinishOrder={(order) => {
          handleOpenOrderTrack(order, 'success_reminder');
        }}
      />

      {/* Order Track Modal */}
      <OrderTrackModal
        isOpen={isOrderTrackOpen}
        onClose={() => setIsOrderTrackOpen(false)}
        order={trackingOrder}
        mode={trackModalMode}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
