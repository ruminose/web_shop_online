'use client';

import React, { useState } from 'react';
import { CartItem, Order } from '@/types';
import {
  X,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  Trash2,
  MapPin,
  FileText,
  ShieldCheck,
  Edit3,
} from 'lucide-react';
import Swal from 'sweetalert2';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderSuccess: () => void;
  onFinishOrder?: (order: Order) => void;
}

const PROMPTPAY_ID = '0863316415';
const PROMPTPAY_PHONE_DISPLAY = '';
const PROMPTPAY_ACCOUNT_NAME = 'ร้าน GreenAura Organic Shop';

// Generate random order code: 2 letters + current date + month + 4 random characters
function generateClientOrderCode(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const prefix = Array.from({ length: 2 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${prefix}${day}${month}-${suffix}`;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  onOrderSuccess,
  onFinishOrder,
}: CheckoutModalProps) {
  // Step: 'address' (หน้ากรอกที่อยู่) -> 'payment' (หน้าชำระเงิน PromptPay QR)
  const [step, setStep] = useState<'address' | 'payment'>('address');

  // Customer Address Info
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Payment states (PromptPay only)
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState<Order | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const shippingFee = subtotal >= 500 ? 0 : 40;
  const originalTotal = subtotal + shippingFee;

  // Active total to pay (with 2 decimal places discount)
  const currentTotal = payAmount ?? originalTotal;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFileError('กรุณาเลือกไฟล์ภาพเท่านั้น (JPG, PNG, WEBP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError('ขนาดไฟล์ภาพต้องไม่เกิน 10MB');
      return;
    }

    setFileError(null);
    setSlipFile(file);
    if (slipPreview) {
      URL.revokeObjectURL(slipPreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setSlipPreview(previewUrl);
  };

  const handleRemoveSlip = () => {
    setSlipFile(null);
    if (slipPreview) {
      URL.revokeObjectURL(slipPreview);
      setSlipPreview(null);
    }
  };

  const handleCloseModal = () => {
    const finished = orderComplete;
    if (slipPreview) {
      URL.revokeObjectURL(slipPreview);
      setSlipPreview(null);
    }
    setSlipFile(null);
    setOrderComplete(null);
    setStep('address');
    setPayAmount(null);
    onClose();
    if (finished && onFinishOrder) {
      onFinishOrder(finished);
    }
  };

  // Step 1 -> Step 2: Validate address, trigger SweetAlert, randomize decimal discount
  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Swal.fire({
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกชื่อ เบอร์โทร และที่อยู่จัดส่งให้ครบถ้วนก่อนดำเนินการต่อ',
        icon: 'warning',
        confirmButtonColor: '#059669',
        confirmButtonText: 'ตกลง',
      });
      return;
    }

    // Trigger SweetAlert warning as required:
    // "ลูกค้ากรุณาเช็คที่อยู่ในการจัดส่งสินค้าให้ถูกต้องก่อนทำงานชำระเงินทุกครั้ง ขอบคุณครับ"
    const alertResult = await Swal.fire({
      title: 'ตรวจสอบข้อมูลการจัดส่ง',
      text: 'ลูกค้ากรุณาเช็คที่อยู่ในการจัดส่งสินค้าให้ถูกต้องก่อนทำการชำระเงินทุกครั้ง',
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'ที่อยู่ถูกต้อง ไปชำระเงิน',
      cancelButtonText: 'กลับไปแก้ไขที่อยู่',
      confirmButtonColor: '#059669',
      cancelButtonColor: '#9ca3af',
      customClass: {
        popup: 'rounded-3xl border border-emerald-100 shadow-2xl font-sans',
        confirmButton: 'rounded-xl font-bold px-5 py-2.5',
        cancelButton: 'rounded-xl font-medium px-5 py-2.5',
      },
    });

    if (alertResult.isConfirmed) {
      // Generate randomized decimal price:
      // Reduced by at most 1-2 Baht, never exceeding cart total, with 2 decimal places (e.g. 500 -> 499.82)
      if (payAmount === null) {
        const maxDiscount = Math.min(1.99, Math.max(0.05, originalTotal - 0.01));
        const minDiscount = 0.05;
        const rand = Math.random() * (maxDiscount - minDiscount) + minDiscount;
        const discount = Math.round(rand * 100) / 100;
        const calculatedFinal = Math.round((originalTotal - discount) * 100) / 100;

        setPayAmount(calculatedFinal);
      }
      setStep('payment');
    }
  };

  // Submit Order (PromptPay + Slip only)
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipFile) {
      Swal.fire({
        title: 'ยังไม่ได้แนบสลิป',
        text: 'กรุณาแนบภาพสลิปหลักฐานการโอนเงินก่อนกดยืนยันการสั่งซื้อ',
        icon: 'warning',
        confirmButtonColor: '#059669',
        confirmButtonText: 'เข้าใจแล้ว',
      });
      return;
    }

    setLoading(true);
    try {
      const generatedOrderCode = generateClientOrderCode();
      const formData = new FormData();
      formData.append('order_code', generatedOrderCode);
      formData.append('customer_name', name.trim());
      formData.append('customer_phone', phone.trim());
      formData.append('customer_address', address.trim());
      formData.append('items', JSON.stringify(items));
      formData.append('total_amount', String(currentTotal));
      formData.append('payment_method', 'promptpay');
      formData.append('slip', slipFile);

      const res = await fetch('/api/orders', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'บันทึกคำสั่งซื้อไม่สำเร็จ');
      }

      const orderData: Order = await res.json();
      setOrderComplete(orderData);
      onOrderSuccess();
    } catch (err: unknown) {
      Swal.fire({
        title: 'เกิดข้อผิดพลาด',
        text: err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการสั่งซื้อ',
        icon: 'error',
        confirmButtonColor: '#059669',
        confirmButtonText: 'ลองใหม่อีกครั้ง',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
        onClick={() => !orderComplete && handleCloseModal()}
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 animate-fade-in my-8">
          {/* Close button */}
          {!orderComplete && (
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 z-10 p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Stepper indicator (Only when in progress) */}
          {!orderComplete && (
            <div className="px-6 pt-6 pb-2 border-b border-emerald-100 bg-emerald-50/40">
              <div className="flex items-center justify-between text-xs font-bold text-gray-500">
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className={`flex items-center gap-1.5 transition-colors ${
                    step === 'address' ? 'text-emerald-800' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                      step === 'address'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    1
                  </span>
                  <span>กรอกที่อยู่จัดส่ง</span>
                </button>

                <div className="flex-1 mx-3 h-0.5 bg-emerald-200/70" />

                <div
                  className={`flex items-center gap-1.5 ${
                    step === 'payment' ? 'text-emerald-800' : 'text-gray-400'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                      step === 'payment'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    2
                  </span>
                  <span>ชำระเงิน PromptPay QR</span>
                </div>
              </div>
            </div>
          )}

          {orderComplete ? (
            /* ========================================================== */
            /* ORDER COMPLETED SUCCESS VIEW */
            /* ========================================================== */
            <div className="p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  สั่งซื้อสินค้าสำเร็จแล้ว!
                </h3>
                <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full text-xs font-bold mt-1">
                  <span>รหัสคำสั่งซื้อ:</span>
                  <span className="text-emerald-800">{orderComplete.order_code || `#${orderComplete.id}`}</span>
                </div>
              </div>

              <div className="bg-emerald-50/70 p-4 rounded-2xl text-left text-xs space-y-2 border border-emerald-100">
                <div className="flex justify-between">
                  <span className="text-gray-600">ผู้รับสินค้า:</span>
                  <span className="font-semibold text-gray-900">{orderComplete.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">เบอร์โทรศัพท์:</span>
                  <span className="font-semibold text-gray-900">{orderComplete.customer_phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">วิธีชำระเงิน:</span>
                  <span className="font-semibold text-emerald-700">สแกน PromptPay QR Code</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">สถานะคำสั่งซื้อ:</span>
                  <span className="px-2 py-0.5 rounded-full font-bold text-[11px] bg-amber-100 text-amber-800">
                    ⏳ รอตรวจสอบสลิป
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-emerald-200/50 font-bold text-sm">
                  <span className="text-gray-800">ยอดชำระทั้งสิ้น:</span>
                  <span className="text-emerald-700">฿{Number(orderComplete.total_amount).toFixed(2)}</span>
                </div>
              </div>

              {orderComplete.slip_url && (
                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 text-left">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={orderComplete.slip_url}
                      alt="สลิปโอนเงิน"
                      className="w-14 h-14 object-cover rounded-xl border border-gray-200 shadow-xs"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-gray-800">แนบสลิปเรียบร้อยแล้ว</p>
                      <p className="text-gray-500 text-[11px]">เจ้าหน้าที่จะตรวจสอบยอดเงินและเตรียมจัดส่งสินค้าให้โดยเร็ว</p>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-xs text-emerald-800/80">
                🌱 ขอบคุณที่ร่วมสนับสนุนสินค้าธรรมชาติ GreenAura ทางร้านจะดำเนินการจัดส่งให้เร็วที่สุด
              </p>

              <button
                onClick={handleCloseModal}
                className="w-full btn-primary py-3 text-sm"
              >
                เสร็จสิ้น / กลับสู่หน้าหลัก
              </button>
            </div>
          ) : step === 'address' ? (
            /* ========================================================== */
            /* STEP 1: ADDRESS FORM VIEW */
            /* ========================================================== */
            <form onSubmit={handleProceedToPayment} className="p-6 sm:p-8 max-h-[82vh] overflow-y-auto">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <h3 className="text-xl font-bold text-gray-900">
                  กรอกข้อมูลที่อยู่จัดส่งสินค้า
                </h3>
              </div>
              <p className="text-xs text-gray-500 mb-5">
                กรุณาระบุข้อมูลที่อยู่และเบอร์ติดต่อให้ถูกต้องชัดเจน
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ชื่อ-นามสกุล ผู้รับสินค้า *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น สมศรี รักธรรมชาติ"
                    className="input-nature"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    เบอร์โทรศัพท์ติดต่อ *
                  </label>
                  <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={(e) => {
                        // ตัดทุกตัวอักษรที่ไม่ใช่ 0-9 ทิ้งทันที
                        const numericOnly = e.target.value.replace(/\D/g, '');
                        setPhone(numericOnly);
                      }}
                      placeholder="เช่น 0812345678"
                      className="input-nature"
                    />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ที่อยู่จัดส่งโดยละเอียด *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="เลขที่บ้าน, ซอย, ถนน, แขวง/ตำบล, เขต/อำเภอ, จังหวัด, รหัสไปรษณีย์"
                    className="input-nature resize-none"
                  />
                </div>

                {/* Items in cart preview */}
                <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-emerald-950 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      สรุปสินค้าในตะกร้า ({items.length} รายการ)
                    </span>
                    <span className="text-xs font-bold text-emerald-700">
                      ฿{originalTotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-[11px] text-gray-600">
                        <span className="truncate max-w-[240px]">{item.name} x {item.quantity}</span>
                        <span className="font-semibold text-gray-800">
                          ฿{(Number(item.price) * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-emerald-100 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-gray-500">ยอดชำระเบื้องต้น</span>
                  <p className="text-lg font-extrabold text-emerald-700">฿{originalTotal.toLocaleString()}</p>
                </div>

                <button
                  type="submit"
                  className="btn-primary py-3 px-6 text-sm flex items-center gap-2"
                >
                  <span>ถัดไปชำระเงิน</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            /* ========================================================== */
            /* STEP 2: PAYMENT VIEW (PROMPTPAY QR + DECIMAL RANDOMIZATION) */
            /* ========================================================== */
            <form onSubmit={handleSubmitOrder} className="p-6 sm:p-8 max-h-[82vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>ย้อนกลับแก้ไขที่อยู่</span>
                </button>

                <div className="flex items-center gap-1 text-[11px] text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-full font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>PromptPay ปลอดภัย 100%</span>
                </div>
              </div>

              {/* Address Recap Box */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 text-xs mb-4 flex items-start justify-between">
                <div>
                  <p className="font-bold text-gray-800">{name} ({phone})</p>
                  <p className="text-gray-500 text-[11px] line-clamp-1">{address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className="text-emerald-700 hover:text-emerald-900 p-1 transition-colors"
                  title="แก้ไขที่อยู่"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              {/* PromptPay QR Code Box with Random Decimal Amount */}
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-100 space-y-4">
                {/* Header info */}
                <div className="flex items-center justify-between pb-3 border-b border-emerald-200/60">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                      PP
                    </div>
                    <div>
                      <p className="font-bold text-emerald-900 text-xs">PromptPay QR Code</p>
                      <p className="text-[10px] text-emerald-700">{PROMPTPAY_ACCOUNT_NAME}</p>
                    </div>
                  </div>
                  {PROMPTPAY_PHONE_DISPLAY && (
                    <span className="text-xs font-extrabold text-emerald-800 bg-white px-2.5 py-1 rounded-full border border-emerald-200">
                      {PROMPTPAY_PHONE_DISPLAY}
                    </span>
                  )}
                </div>

                {/* QR Code Container */}
                <div className="flex flex-col items-center justify-center py-2">
                  <div className="p-3 bg-white rounded-2xl shadow-sm border border-emerald-200 flex flex-col items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/promptpay-static-qr.jpg"
                      alt="PromptPay QR Code"
                      className="w-56 max-w-full h-auto object-contain rounded-xl"
                    />
                    <div className="mt-3 text-center">
                      <p className="text-2xl font-black text-emerald-800 tracking-tight">
                        ฿{currentTotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-2 text-center">
                    เปิดแอปธนาคารแล้วสแกน QR โอนตามยอดที่แสดง จากนั้นแนบสลิปด้านล่าง
                  </p>
                </div>

                {/* Slip Upload Section */}
                <div className="pt-2 border-t border-emerald-200/60">
                  <label className="block text-xs font-bold text-gray-800 mb-1.5 flex items-center justify-between">
                    <span>หลักฐานการโอนเงิน (สลิป) *</span>
                    <span className="text-[10px] font-bold text-red-500">จำเป็นต้องแนบสลิป</span>
                  </label>

                  {!slipPreview ? (
                    <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-white rounded-2xl cursor-pointer transition-colors group">
                      <Upload className="w-6 h-6 text-emerald-600 mb-1 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-semibold text-gray-700">คลิกเพื่อเลือกไฟล์สลิป</span>
                      <span className="text-[10px] text-gray-400 mt-0.5">รองรับไฟล์ JPG, PNG, WEBP (สูงสุด 10MB)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="p-3 bg-white rounded-2xl border border-emerald-200 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slipPreview}
                          alt="ตัวอย่างสลิป"
                          className="w-14 h-14 object-cover rounded-xl border border-gray-200 shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">
                            {slipFile?.name || 'สลิปการโอนเงิน'}
                          </p>
                          <p className="text-[10px] text-emerald-600 font-medium">
                            ✓ แนบรูปภาพแล้ว ({((slipFile?.size || 0) / 1024).toFixed(1)} KB)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <label className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer transition-colors" title="เปลี่ยนรูป">
                          <ImageIcon className="w-4 h-4" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleRemoveSlip}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="ลบรูปภาพ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {fileError && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{fileError}</span>
                    </p>
                  )}

                  {!slipFile && !fileError && (
                    <p className="text-[11px] text-amber-700 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>กรุณาแนบภาพสลิปเพื่อปลดล็อกปุ่มยืนยันการสั่งซื้อ</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Footer submit area */}
              <div className="mt-6 pt-4 border-t border-emerald-100 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-gray-500">ยอดชำระสุทธิ</span>
                  <p className="text-lg font-extrabold text-emerald-700">฿{currentTotal.toFixed(2)}</p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !slipFile}
                  className={`py-3 px-6 text-sm flex items-center gap-2 rounded-2xl font-bold transition-all ${
                    !slipFile
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'btn-primary shadow-lg shadow-emerald-700/20'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>กำลังบันทึกคำสั่งซื้อ...</span>
                    </>
                  ) : !slipFile ? (
                    <>
                      <AlertCircle className="w-4 h-4" />
                      <span>กรุณาแนบสลิปก่อน</span>
                    </>
                  ) : (
                    <>
                      <span>ยืนยันการสั่งซื้อ</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
