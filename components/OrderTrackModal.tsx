'use client';

import React, { useState } from 'react';
import { Order } from '@/types';
import {
  X,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  Copy,
  Check,
  ShoppingBag,
  MapPin,
  Phone,
  User,
  ExternalLink,
  MessageCircle,
  FileEdit,
} from 'lucide-react';

interface OrderTrackModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  mode?: 'success_reminder' | 'tracking';
}

export default function OrderTrackModal({
  isOpen,
  onClose,
  order,
  mode = 'tracking',
}: OrderTrackModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  const handleCopyCode = () => {
    const code = order.order_code || `#${order.id}`;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    switch (order.status) {
      case 'paid':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
          title: 'ชำระเงินแล้ว (Paid)',
          desc: 'ตรวจสอบยอดเงินเรียบร้อยแล้ว เตรียมจัดส่งสินค้าให้คุณ',
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          badgeBg: 'bg-emerald-600 text-white',
        };
      case 'shipped':
        return {
          icon: <Truck className="w-5 h-5 text-blue-600" />,
          title: 'จัดส่งสินค้าแล้ว (Shipped)',
          desc: order.shipped_at
            ? `จัดส่งเมื่อ ${new Date(order.shipped_at).toLocaleDateString('th-TH')} เวลา ${new Date(order.shipped_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`
            : 'สินค้าถูกจัดส่งเรียบร้อยแล้ว',
          bg: 'bg-blue-50 border-blue-200 text-blue-900',
          badgeBg: 'bg-blue-600 text-white',
        };
      case 'editing':
        return {
          icon: <FileEdit className="w-5 h-5 text-purple-600" />,
          title: 'กำลังแก้ไขรายการ (Editing)',
          desc: order.status_note || 'อยู่ระหว่างการประสานงานแก้ไขรายละเอียดคำสั่งซื้อ',
          bg: 'bg-purple-50 border-purple-200 text-purple-900',
          badgeBg: 'bg-purple-600 text-white',
        };
      case 'cancelled':
        return {
          icon: <AlertCircle className="w-5 h-5 text-red-600" />,
          title: 'ยกเลิกคำสั่งซื้อ (Cancelled)',
          desc: order.status_note ? `สาเหตุ: ${order.status_note}` : 'คำสั่งซื้อนี้ถูกยกเลิกแล้ว',
          bg: 'bg-red-50 border-red-200 text-red-900',
          badgeBg: 'bg-red-600 text-white',
        };
      case 'pending':
      default:
        return {
          icon: <Clock className="w-5 h-5 text-amber-600" />,
          title: 'รอตรวจสอบสลิปการชำระเงิน (Pending)',
          desc: 'ปกติจะใช้เวลาประมาณ 15-30 นาทีในการตรวจสอบสลิปชำระเงิน',
          bg: 'bg-amber-50 border-amber-200 text-amber-900',
          badgeBg: 'bg-amber-500 text-white',
        };
    }
  };

  const statusInfo = getStatusBadge();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden animate-fade-in my-8 max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-emerald-100 bg-emerald-50/50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">
                  {mode === 'success_reminder' ? 'ยืนยันข้อมูลคำสั่งซื้อ' : 'ติดตามสถานะคำสั่งซื้อ'}
                </h3>
                <p className="text-[11px] text-gray-500">
                  GreenAura Organic & Natural Store
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
            {/* Status Section (อยู่ด้านบนตามที่กำหนด) */}
            <div className={`p-4 rounded-2xl border ${statusInfo.bg} space-y-2`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">สถานะการชำระเงิน</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusInfo.badgeBg}`}>
                  {statusInfo.title}
                </span>
              </div>
              <div className="flex items-start gap-2.5 pt-1">
                <div className="shrink-0 mt-0.5">{statusInfo.icon}</div>
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-gray-900">{statusInfo.title}</p>
                  <p className="text-gray-600 text-[11px] mt-0.5">{statusInfo.desc}</p>
                </div>
              </div>
            </div>

            {/* Order Code Banner */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-gray-400 font-semibold uppercase block">
                  รหัสคำสั่งซื้อ (Order Code)
                </span>
                <p className="text-base font-black text-emerald-800 font-mono tracking-wide">
                  {order.order_code || `#${order.id}`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="btn-outline py-1.5 px-3 text-xs flex items-center gap-1.5 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอกรหัส</span>
                  </>
                )}
              </button>
            </div>

            {/* Customer Details */}
            <div className="p-4 bg-gray-50/70 rounded-2xl border border-gray-200 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-gray-900 border-b border-gray-200 pb-2">
                <User className="w-4 h-4 text-emerald-700" />
                <span>ข้อมูลผู้สั่งซื้อและสถานที่จัดส่ง</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[11px] text-gray-400 block">ชื่อ-นามสกุล:</span>
                  <p className="font-semibold text-gray-800">{order.customer_name}</p>
                </div>
                <div>
                  <span className="text-[11px] text-gray-400 block">เบอร์โทรศัพท์:</span>
                  <p className="font-semibold text-emerald-800 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    <span>{order.customer_phone}</span>
                  </p>
                </div>
              </div>
              <div className="pt-1">
                <span className="text-[11px] text-gray-400 block">ที่อยู่จัดส่ง:</span>
                <p className="text-gray-700 leading-relaxed flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                  <span>{order.customer_address}</span>
                </p>
              </div>
            </div>

            {/* Ordered Items List & Total Amount (ด้านล่างเป็น สินค้าที่ลูกค้าสั่งและยอดการชำระ) */}
            <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-100 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                  <span>สินค้าที่สั่งซื้อ ({Array.isArray(order.items) ? order.items.length : 0} รายการ)</span>
                </span>
                <span className="text-xs font-bold text-emerald-800">
                  ยอดรวม ฿{Number(order.total_amount).toFixed(2)}
                </span>
              </div>

              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {Array.isArray(order.items) && order.items.length > 0 ? (
                  order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-emerald-50 last:border-b-0">
                      <div className="flex items-center gap-2 min-w-0">
                        {item.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-8 h-8 rounded-lg object-cover border border-emerald-100 shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-[10px] shrink-0">
                            {idx + 1}
                          </div>
                        )}
                        <span className="text-gray-800 font-medium truncate max-w-[200px]">
                          {item.name}
                        </span>
                        <span className="text-gray-400 text-[11px] shrink-0">
                          x{item.quantity}
                        </span>
                      </div>
                      <span className="font-semibold text-gray-900 shrink-0">
                        ฿{(Number(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 text-center py-2">ไม่มีข้อมูลสินค้า</p>
                )}
              </div>

              <div className="pt-2 border-t border-emerald-200/60 flex items-center justify-between font-bold">
                <span className="text-xs text-gray-700">ยอดชำระสุทธิทั้งสิ้น:</span>
                <span className="text-base text-emerald-800 font-extrabold">
                  ฿{Number(order.total_amount).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Notice / Warning Message */}
            <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200/80 text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>คำแนะนำการติดตามสถานะ</span>
              </div>
              {mode === 'success_reminder' ? (
                <p className="text-[11px] leading-relaxed text-amber-900">
                  ลูกค้าสามารถติดตามสถานะการชำระเงินได้ โดยบันทึกรหัสคำสั่งซื้อ{' '}
                  <b className="font-mono underline">{order.order_code || `#${order.id}`}</b>{' '}
                  และใส่ในช่องค้นหาด้านหน้าเว็บไซต์ (ปกติจะใช้เวลาประมาณ 15-30 นาทีในการตรวจสอบสลิปชำระเงิน)
                  หากสถานะของคำสั่งซื้อสำเร็จร้านค้าจะส่งสินค้าให้ลูกค้าภายใน 1-2 วันทำการ หากติดปัญหาใดๆ สามารถติดต่อได้ทันที
                </p>
              ) : (
                <p className="text-[11px] leading-relaxed text-amber-900">
                  หากสถานะเปลี่ยนเป็น <b>ชำระเงินแล้ว</b> สินค้าจะถูกจัดส่งภายใน 1-2 วันทำการ หากติดปัญหาใดๆ สามารถติดต่อได้ทันที
                </p>
              )}
            </div>

            {/* Contact Channels & QR Code (ช่องทางการติดต่อ) */}
            <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 space-y-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-emerald-950">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>ช่องทางการติดต่อร้านค้า</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div className="space-y-2">
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-gray-400 block font-semibold">LINE ID:</span>
                    <p className="text-sm font-bold text-emerald-800 font-mono">rxrm</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-gray-400 block font-semibold">SHOPEE:</span>
                    <p className="text-sm font-bold text-emerald-800">We Are animal</p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-emerald-100">
                  <span className="text-[10px] text-gray-500 font-medium mb-1.5 text-center">
                    หรือแอดเพื่อนโดยใช้ QR Code นี้
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/contact-qr.jpg"
                    alt="LINE Contact QR Code"
                    className="w-32 h-32 object-contain rounded-lg border border-gray-200 shadow-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-emerald-100 bg-gray-50/80 flex justify-end shrink-0">
            <button
              onClick={onClose}
              className="btn-primary text-xs py-2.5 px-6"
            >
              เข้าใจแล้ว / ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
