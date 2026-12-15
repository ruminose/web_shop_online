'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Lock,
  User,
  Leaf,
  ArrowRight,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบถ้วน');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      }

      // Success -> Redirect to /admin
      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfdfc] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background Soft Green Glow Blobs */}
      <div className="absolute top-10 left-1/4 w-80 h-80 bg-emerald-200/40 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-green-200/30 rounded-full blur-3xl pointer-events-none animate-float-slow" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-700 to-green-500 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <Leaf className="w-6 h-6 animate-leaf" />
            </div>
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            เข้าสู่ระบบหลังบ้าน
          </h1>
          <p className="text-xs text-emerald-800/70 font-medium">
            GreenAura Admin Authentication Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="card-nature bg-white p-7 sm:p-8 shadow-xl shadow-emerald-950/5 border border-emerald-100 animate-fade-in space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            {/* Username / ID */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5">
                รหัสประจำตัว / ชื่อผู้ใช้ (ID / Username) *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="ระบุชื่อผู้ใช้"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-nature !pl-10 pr-3 py-2.5"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5">
                รหัสผ่าน (Password) *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-nature !pl-10 pr-3 py-2.5"
                />
              </div>
            </div>

            {/* Credentials Tip */}
            <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-100 text-[11px] text-emerald-900 flex items-center justify-between">
              <div>
                <span className="font-bold">รหัสเริ่มต้น:</span> id: <span className="font-mono font-bold text-emerald-700">admin</span> / password: <span className="font-mono font-bold text-emerald-700">1234</span>
              </div>
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary text-sm py-3 mt-2 shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังตรวจสอบความปลอดภัย...</span>
                </>
              ) : (
                <>
                  <span>เข้าสู่ระบบหลังบ้าน</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center border-t border-emerald-50">
            <Link
              href="/"
              className="text-xs text-gray-500 hover:text-emerald-700 transition-colors"
            >
              ← กลับไปยังหน้าร้านค้า GreenAura
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
