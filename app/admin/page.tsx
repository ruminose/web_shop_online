'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { Product, Category, Order } from '@/types';
import {
  ArrowLeft,
  Plus,
  Search,
  Edit2,
  Trash2,
  Database,
  CheckCircle2,
  Package,
  ShoppingBag,
  Leaf,
  Loader2,
  Users,
  LogOut,
  Layers,
  UserCheck,
  Eye,
  ExternalLink,
  X,
  Calendar,
  User,
  FileText,
  ArrowUpDown,
  RotateCcw,
  Truck,
} from 'lucide-react';

interface AdminUser {
  id: number;
  username: string;
  name: string;
  role: string;
  created_at: string;
}

interface CurrentAdminUser {
  id: number;
  username: string;
  name: string;
  role: string;
}

export default function AdminPage() {
  const router = useRouter();

  // Auth State
  const [currentUser, setCurrentUser] = useState<CurrentAdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Tab State
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'admins' | 'database'>('products');

  // Products & Orders Data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters in Admin Products
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Product Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Admin User Modals
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [isDeleteAdminModalOpen, setIsDeleteAdminModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState<AdminUser | null>(null);

  // Slip Preview Modal
  const [selectedSlipOrder, setSelectedSlipOrder] = useState<Order | null>(null);

  // Orders Filters & Search
  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderDateFilter, setOrderDateFilter] = useState('');
  const [orderSortBy, setOrderSortBy] = useState<'date-desc' | 'date-asc' | 'price-desc' | 'price-asc'>('date-desc');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Order Detail Modals (Read-only)
  const [selectedCustomerOrder, setSelectedCustomerOrder] = useState<Order | null>(null);
  const [selectedItemsOrder, setSelectedItemsOrder] = useState<Order | null>(null);

  // Product Form Fields
  const [formData, setFormData] = useState({
    name: '',
    category_id: 1,
    category_name: '',
    price: '',
    original_price: '',
    stock: 10,
    badge: 'มาใหม่',
    image_url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    description: '',
    is_featured: true,
  });

  // Admin User Form Fields (No email)
  const [adminFormData, setAdminFormData] = useState({
    username: '',
    password: '',
    name: '',
    role: 'admin',
  });

  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Fetch all data from database (declared first so it can be called safely)
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [prodRes, catRes, orderRes, adminRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/orders'),
        fetch('/api/admin-users'),
      ]);

      if (prodRes.ok) setProducts(await prodRes.json());
      if (catRes.ok) setCategories(await catRes.json());
      if (orderRes.ok) setOrders(await orderRes.json());
      if (adminRes.ok) setAdminUsers(await adminRes.json());
    } catch (err: unknown) {
      console.error('Failed to load admin data:', err);
      showToast('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Verify Authentication
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.push('/admin/login');
          return;
        }
        const data = await res.json();
        if (isMounted) {
          setCurrentUser(data.user);
          loadData();
        }
      } catch {
        router.push('/admin/login');
      } finally {
        if (isMounted) {
          setAuthChecking(false);
        }
      }
    }
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [router, loadData]);

  // 3. Force logout immediately whenever admin exits or closes the admin window
  useEffect(() => {
    const handleExit = () => {
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon('/api/auth/logout');
      } else {
        fetch('/api/auth/logout', { method: 'POST', keepalive: true }).catch(() => {});
      }
    };

    window.addEventListener('pagehide', handleExit);
    window.addEventListener('beforeunload', handleExit);

    return () => {
      window.removeEventListener('pagehide', handleExit);
      window.removeEventListener('beforeunload', handleExit);
    };
  }, []);

  // Logout Handler
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err: unknown) {
      console.error('Logout error:', err);
    }
  };

  // Sample quick images
  const sampleImages = [
    { label: 'ชาสมุนไพร', url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80' },
    { label: 'เซรั่มธรรมชาติ', url: 'https://images.unsplash.com/photo-1608248597359-545a90945598?auto=format&fit=crop&w=800&q=80' },
    { label: 'เทียนหอมออร์แกนิค', url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80' },
    { label: 'ต้นไม้ตกแต่ง', url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80' },
    { label: 'น้ำผึ้งแท้', url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80' },
    { label: 'สบู่โฮมเมด', url: 'https://images.unsplash.com/photo-1607006314177-3e1140026e3c?auto=format&fit=crop&w=800&q=80' },
  ];

  // ==========================================
  // PRODUCT CRUD HANDLERS
  // ==========================================
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category_id: categories[0]?.id || 1,
      category_name: categories[0]?.name || '',
      price: '',
      original_price: '',
      stock: 15,
      badge: 'มาใหม่',
      image_url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
      description: '',
      is_featured: true,
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category_id: product.category_id || 1,
      category_name: product.category_name || '',
      price: String(product.price),
      original_price: product.original_price ? String(product.original_price) : '',
      stock: product.stock,
      badge: product.badge || '',
      image_url: product.image_url,
      description: product.description || '',
      is_featured: product.is_featured ?? true,
    });
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: prevent empty values and negative stock/price
    if (!formData.name.trim()) {
      alert('กรุณากรอกชื่อสินค้า');
      return;
    }

    const priceNum = parseFloat(formData.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('ราคาขายต้องเป็นตัวเลขที่มากกว่า 0');
      return;
    }

    const stockNum = parseInt(String(formData.stock), 10);
    if (isNaN(stockNum) || stockNum < 0) {
      alert('จำนวนสต็อกต้องเป็นตัวเลขและไม่ติดลบ');
      return;
    }

    if (formData.original_price) {
      const origNum = parseFloat(formData.original_price);
      if (isNaN(origNum) || origNum < 0) {
        alert('ราคาเต็มต้องเป็นตัวเลขและไม่ติดลบ');
        return;
      }
    }

    setSubmitting(true);
    try {
      const selectedCat = categories.find((c) => c.id === Number(formData.category_id));
      const payload = {
        name: formData.name.trim(),
        price: priceNum,
        original_price: formData.original_price ? parseFloat(formData.original_price) : null,
        category_id: formData.category_id,
        category_name: selectedCat ? selectedCat.name : formData.category_name,
        stock: stockNum,
        badge: formData.badge,
        image_url: formData.image_url.trim(),
        description: formData.description.trim(),
        is_featured: formData.is_featured,
      };

      let res: Response;
      if (editingProduct) {
        res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'บันทึกข้อมูลไม่สำเร็จ');
      }

      showToast(editingProduct ? 'แก้ไขสินค้าเรียบร้อยแล้ว' : 'เพิ่มสินค้าใหม่เรียบร้อยแล้ว');
      setIsFormModalOpen(false);
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelete = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      setSubmitting(true);
      const res = await fetch(`/api/products/${productToDelete.id}`, { method: 'DELETE' });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'ลบสินค้าไม่สำเร็จ');

      showToast(`ลบ "${productToDelete.name}" ออกจากระบบแล้ว`);
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการลบสินค้า');
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // ADMIN USERS CRUD HANDLERS (No email)
  // ==========================================
  const handleOpenCreateAdmin = () => {
    setEditingAdmin(null);
    setAdminFormData({
      username: '',
      password: '',
      name: '',
      role: 'admin',
    });
    setIsAdminModalOpen(true);
  };

  const handleOpenEditAdmin = (admin: AdminUser) => {
    setEditingAdmin(admin);
    setAdminFormData({
      username: admin.username,
      password: '', // Empty password field by default when editing
      name: admin.name,
      role: admin.role,
    });
    setIsAdminModalOpen(true);
  };

  const handleAdminFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: prevent empty values
    if (!adminFormData.name.trim()) {
      alert('กรุณากรอกชื่อผู้ดูแลระบบ');
      return;
    }

    if (!editingAdmin) {
      if (!adminFormData.username.trim() || !adminFormData.password.trim()) {
        alert('กรุณากำหนด Username และ Password สำหรับผู้ดูแลใหม่');
        return;
      }
      if (adminFormData.password.trim().length < 4) {
        alert('รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
        return;
      }
    } else {
      // Editing admin: if password provided, must be >= 4 chars
      if (adminFormData.password.trim().length > 0 && adminFormData.password.trim().length < 4) {
        alert('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
        return;
      }
    }

    setSubmitting(true);
    try {
      let res: Response;
      if (editingAdmin) {
        // UPDATE (if password is empty string, backend preserves original password)
        res = await fetch(`/api/admin-users/${editingAdmin.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: adminFormData.name.trim(),
            role: adminFormData.role,
            password: adminFormData.password.trim() || undefined,
          }),
        });
      } else {
        // CREATE
        res = await fetch('/api/admin-users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: adminFormData.username.trim(),
            password: adminFormData.password.trim(),
            name: adminFormData.name.trim(),
            role: adminFormData.role,
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'บันทึกข้อมูลผู้ดูแลไม่สำเร็จ');
      }

      showToast(editingAdmin ? 'แก้ไขข้อมูลผู้ดูแลเรียบร้อยแล้ว' : 'เพิ่มผู้ดูแลระบบคนใหม่สำเร็จ');
      setIsAdminModalOpen(false);
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกข้อมูลผู้ดูแล');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDeleteAdmin = (admin: AdminUser) => {
    setAdminToDelete(admin);
    setIsDeleteAdminModalOpen(true);
  };

  const handleConfirmDeleteAdmin = async () => {
    if (!adminToDelete) return;
    try {
      setSubmitting(true);
      const res = await fetch(`/api/admin-users/${adminToDelete.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ลบผู้ดูแลระบบไม่สำเร็จ');

      showToast(`ลบผู้ดูแล "${adminToDelete.name}" ออกจากระบบแล้ว`);
      setIsDeleteAdminModalOpen(false);
      setAdminToDelete(null);
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการลบผู้ดูแล');
    } finally {
      setSubmitting(false);
    }
  };

  // Orders Status Update
  const handleUpdateOrderStatus = async (
    orderId: number,
    newStatus: string,
    statusNote?: string | null,
    shippedAt?: string | null
  ) => {
    try {
      const payload: { status: string; status_note?: string | null; shipped_at?: string | null } = { status: newStatus };
      if (statusNote !== undefined) {
        payload.status_note = statusNote;
      }
      if (shippedAt !== undefined) {
        payload.shipped_at = shippedAt;
      }
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast('อัปเดตสถานะคำสั่งซื้อแล้ว');
        loadData();
        return true;
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'เกิดข้อผิดพลาดในการอัปเดตสถานะ');
        return false;
      }
    } catch (err: unknown) {
      console.error('Update order status error:', err);
      showToast('เกิดข้อผิดพลาดในการเชื่อมต่อ');
      return false;
    }
  };

  // Edit or set shipped timestamp
  const handleEditShippedAt = async (order: Order) => {
    const defaultDate = order.shipped_at
      ? new Date(new Date(order.shipped_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    const result = await Swal.fire({
      title: 'บันทึกวันเวลาที่จัดส่งสินค้า',
      html: `
        <div style="text-align: left; font-size: 13px; color: #4b5563; margin-bottom: 8px;">
          รหัสคำสั่งซื้อ: <strong style="color: #111827;">${order.order_code || `#${order.id}`}</strong><br/>
          ลูกค้า: <strong style="color: #111827;">${order.customer_name}</strong>
        </div>
        <div style="text-align: left; font-size: 12px; color: #6b7280; margin-bottom: 4px;">
          ระบุวันและเวลาที่ดำเนินการจัดส่งสินค้า: <span style="color: #ef4444;">*</span>
        </div>
      `,
      input: 'datetime-local',
      inputValue: defaultDate,
      showCancelButton: true,
      confirmButtonText: 'บันทึกวันเวลาจัดส่ง',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#9ca3af',
      customClass: {
        popup: 'rounded-3xl border border-gray-100 shadow-2xl font-sans',
        input: 'rounded-xl text-xs border border-gray-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
        confirmButton: 'rounded-xl font-bold px-5 py-2.5',
        cancelButton: 'rounded-xl font-medium px-5 py-2.5',
      },
      inputValidator: (val) => {
        if (!val) return 'กรุณาเลือกวันเวลาที่จัดส่งสินค้า';
        return null;
      },
    });

    if (result.isConfirmed && result.value) {
      await handleUpdateOrderStatus(order.id, 'shipped', undefined, new Date(result.value).toISOString());
    }
  };

  // Popup for Cancel or Edit status details
  const handleStatusChangeRequest = async (order: Order, newStatus: string): Promise<boolean> => {
    if (newStatus === 'cancelled' || newStatus === 'editing') {
      const isCancel = newStatus === 'cancelled';
      const result = await Swal.fire({
        title: isCancel ? 'ระบุสาเหตุการยกเลิกคำสั่งซื้อ' : 'ระบุรายละเอียดการแก้ไขรายการ',
        html: `
          <div style="text-align: left; font-size: 13px; color: #4b5563; margin-bottom: 8px;">
            รหัสคำสั่งซื้อ: <strong style="color: #111827;">${order.order_code || `#${order.id}`}</strong><br/>
            ลูกค้า: <strong style="color: #111827;">${order.customer_name}</strong>
          </div>
          <div style="text-align: left; font-size: 12px; color: #6b7280; margin-bottom: 4px;">
            ${isCancel ? 'กรุณาระบุสาเหตุการยกเลิกคำสั่งซื้อก่อนบันทึก:' : 'กรุณาระบุรายละเอียดการแก้ไขรายการก่อนบันทึก:'} <span style="color: #ef4444;">*</span>
          </div>
        `,
        input: 'textarea',
        inputValue: order.status_note || '',
        inputPlaceholder: isCancel
          ? 'เช่น ลูกค้าขอยกเลิกคำสั่งซื้อ, สินค้าหมดสต็อก, สลิปโอนเงินไม่ถูกต้อง...'
          : 'เช่น ลูกค้าขอเปลี่ยนรายการสินค้า/จำนวน, แก้ไขที่อยู่จัดส่ง, ขอเปลี่ยนเบอร์โทร...',
        inputAttributes: {
          rows: '3',
        },
        showCancelButton: true,
        confirmButtonText: 'ยืนยันเพื่อบันทึก',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: isCancel ? '#ef4444' : '#7c3aed',
        cancelButtonColor: '#9ca3af',
        customClass: {
          popup: 'rounded-3xl border border-gray-100 shadow-2xl font-sans',
          input: 'rounded-xl text-xs border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500',
          confirmButton: 'rounded-xl font-bold px-5 py-2.5',
          cancelButton: 'rounded-xl font-medium px-5 py-2.5',
        },
        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return 'กรุณากรอกรายละเอียดก่อนกดยืนยันเพื่อบันทึก';
          }
          return null;
        },
      });

      if (result.isConfirmed && result.value) {
        return await handleUpdateOrderStatus(order.id, newStatus, result.value.trim());
      }
      return false;
    }

    // Direct update for other statuses (paid, shipped, pending)
    return await handleUpdateOrderStatus(order.id, newStatus);
  };

  // Calculations for stats
  const totalStock = products.reduce((sum, p) => sum + Number(p.stock), 0);
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);

  // Filtered and Sorted Orders
  const filteredOrders = useMemo(() => {
    return orders
      .filter((o) => {
        // Search term (order_code, customer_name, customer_phone, customer_address)
        if (orderSearchTerm.trim()) {
          const term = orderSearchTerm.toLowerCase();
          const code = (o.order_code || '').toLowerCase();
          const idStr = String(o.id);
          const name = (o.customer_name || '').toLowerCase();
          const phone = (o.customer_phone || '').toLowerCase();
          const addr = (o.customer_address || '').toLowerCase();
          if (
            !code.includes(term) &&
            !idStr.includes(term) &&
            !name.includes(term) &&
            !phone.includes(term) &&
            !addr.includes(term)
          ) {
            return false;
          }
        }

        // Date picker filter (YYYY-MM-DD)
        if (orderDateFilter) {
          if (!o.created_at) return false;
          const d = new Date(o.created_at);
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          const orderDateStr = `${year}-${month}-${day}`;
          if (orderDateStr !== orderDateFilter) {
            return false;
          }
        }

        // Status filter
        if (orderStatusFilter !== 'all') {
          if (o.status !== orderStatusFilter) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (orderSortBy === 'price-desc') {
          return Number(b.total_amount) - Number(a.total_amount);
        }
        if (orderSortBy === 'price-asc') {
          return Number(a.total_amount) - Number(b.total_amount);
        }
        if (orderSortBy === 'date-asc') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [orders, orderSearchTerm, orderDateFilter, orderSortBy, orderStatusFilter]);

  // Filtered products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat =
      selectedCategory === 'all' ||
      String(p.category_id) === selectedCategory ||
      p.category_name === selectedCategory;
    return matchesSearch && matchesCat;
  });

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#fbfdfc] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-3" />
        <p className="text-xs font-semibold text-emerald-900">กำลังตรวจสอบสิทธิ์การเข้าถึงหลังบ้าน...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfdfc] text-[#182820] flex flex-col">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 glass-nature px-5 py-3 rounded-2xl shadow-xl shadow-emerald-950/10 border border-emerald-300 text-emerald-950 text-xs sm:text-sm font-semibold flex items-center gap-3 animate-fade-in">
          <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100">
        <div className="container-nature">
          <div className="flex items-center justify-between h-20 gap-4">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
                    navigator.sendBeacon('/api/auth/logout');
                  } else {
                    fetch('/api/auth/logout', { method: 'POST', keepalive: true }).catch(() => {});
                  }
                }}
                className="btn-outline text-xs py-2 px-3 flex items-center gap-1.5"
                title="กลับไปที่หน้าร้านค้า"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">ไปหน้าร้านค้า</span>
              </Link>

              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-700 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
                    GreenAura Admin Dashboard
                  </h1>
                  <p className="text-[11px] text-emerald-700">ระบบจัดการหลังบ้าน & สิทธิ์การเข้าถึง</p>
                </div>
              </div>
            </div>

            {/* Current user & Logout */}
            <div className="flex items-center gap-3">
              {currentUser && (
                <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                    {currentUser.name ? currentUser.name[0] : 'A'}
                  </div>
                  <div className="text-left text-xs leading-none">
                    <p className="font-bold text-emerald-950">{currentUser.name}</p>
                    <p className="text-[10px] text-emerald-700">@{currentUser.username}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900">
                    {currentUser.role}
                  </span>
                </div>
              )}

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="btn-danger text-xs py-2 px-3"
                title="ออกจากระบบหลังบ้าน"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container-nature py-8 flex-1 space-y-8">
        {/* Metric Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="card-nature p-5 bg-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">สินค้าในระบบทั้งหมด</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800">{products.length}</p>
            <p className="text-[11px] text-gray-400 mt-1">พร้อมระบบเพิ่ม/ลบ/แก้ไข</p>
          </div>

          <div className="card-nature p-5 bg-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">จำนวนสต็อกคงเหลือ</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800">{totalStock}</p>
            <p className="text-[11px] text-gray-400 mt-1">ชิ้นในคลังสินค้า</p>
          </div>

          <div className="card-nature p-5 bg-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">คำสั่งซื้อจากหน้าร้าน</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800">{orders.length}</p>
            <p className="text-[11px] text-emerald-600 mt-1">ยอดรวม ฿{totalRevenue.toLocaleString()}</p>
          </div>

          <div className="card-nature p-5 bg-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">ผู้ดูแลระบบ (Admin Users)</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800">{adminUsers.length}</p>
            <p className="text-[11px] text-gray-400 mt-1">ผู้มีสิทธิ์เข้าถึงหลังบ้าน</p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-emerald-100 gap-4 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'products'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>จัดการสินค้า (Products CRUD)</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {products.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>คำสั่งซื้อจากลูกค้า (Orders)</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('admins')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'admins'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>จัดการผู้ดูแลระบบ (Admin Users)</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {adminUsers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'database'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>ข้อมูลฐานข้อมูล (Database Info)</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: PRODUCT CRUD */}
        {/* ======================================================== */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-emerald-100 shadow-sm">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาชื่อ หรือรายละเอียด..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-nature pl-9 pr-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input-nature py-2 px-3 text-xs w-full sm:w-auto"
                >
                  <option value="all">หมวดหมู่ทั้งหมด</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleOpenCreate}
                  className="btn-primary text-xs py-2 px-4 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>เพิ่มสินค้า</span>
                </button>
              </div>
            </div>

            <div className="card-nature bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-emerald-50/70 border-b border-emerald-100 text-emerald-900 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">รูปภาพ</th>
                      <th className="py-3.5 px-4">ชื่อสินค้า</th>
                      <th className="py-3.5 px-4">หมวดหมู่</th>
                      <th className="py-3.5 px-4">ราคาขาย</th>
                      <th className="py-3.5 px-4">สต็อก</th>
                      <th className="py-3.5 px-4">ป้ายกำกับ</th>
                      <th className="py-3.5 px-4 text-center">จัดการ (CRUD)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-gray-400">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                          กำลังโหลดข้อมูลสินค้า...
                        </td>
                      </tr>
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-gray-400">
                          ไม่พบรายการสินค้าที่ค้นหา
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const isOutOfStock = p.stock <= 0;
                        const isLowStock = p.stock > 0 && p.stock <= 5;

                        return (
                          <tr key={p.id} className="hover:bg-emerald-50/30 transition-colors">
                            <td className="py-3 px-4">
                              <div className="w-12 h-12 rounded-xl overflow-hidden bg-emerald-50 border border-emerald-100">
                                <img
                                  src={p.image_url}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-bold text-gray-900 line-clamp-1">{p.name}</p>
                              <p className="text-[11px] text-gray-500 line-clamp-1">
                                {p.description || 'ไม่มีคำอธิบาย'}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                                {p.category_name || 'ทั่วไป'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-bold text-emerald-700">
                                ฿{Number(p.price).toLocaleString()}
                              </div>
                              {p.original_price && Number(p.original_price) > Number(p.price) && (
                                <div className="text-[10px] text-gray-400 line-through">
                                  ฿{Number(p.original_price).toLocaleString()}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {isOutOfStock ? (
                                <span className="text-[11px] font-bold text-red-600 px-2 py-0.5 rounded bg-red-50">
                                  หมด (0)
                                </span>
                              ) : isLowStock ? (
                                <span className="text-[11px] font-bold text-amber-600 px-2 py-0.5 rounded bg-amber-50">
                                  เหลือน้อย ({p.stock})
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-emerald-700 px-2 py-0.5 rounded bg-emerald-50">
                                  {p.stock} ชิ้น
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {p.badge ? (
                                <span className="badge-eco text-[10px]">{p.badge}</span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenEdit(p)}
                                  className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 rounded-lg transition-colors"
                                  title="แก้ไขสินค้า (Update)"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenDelete(p)}
                                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                  title="ลบสินค้า (Delete)"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: ORDERS MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="card-nature bg-white overflow-hidden shadow-sm">
              {/* Header & Filter Toolbar */}
              <div className="p-4 border-b border-emerald-100 bg-emerald-50/40 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">รายการคำสั่งซื้อจากลูกค้า</h3>
                    <p className="text-xs text-gray-500">
                      บันทึกข้อมูลจากหน้าชำระเงินของลูกค้า พร้อมระบบตรวจสอบสลิปและกรองข้อมูล
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-full self-start sm:self-auto">
                    พบ {filteredOrders.length} ออเดอร์ (ทั้งหมด {orders.length})
                  </span>
                </div>

                {/* Filter Controls Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={orderSearchTerm}
                      onChange={(e) => setOrderSearchTerm(e.target.value)}
                      placeholder="ค้นหารหัส, ชื่อลูกค้า, เบอร์โทร..."
                      className="w-full text-xs py-2 pl-9 pr-8 rounded-xl border border-emerald-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    {orderSearchTerm && (
                      <button
                        onClick={() => setOrderSearchTerm('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Date Picker (เลือกวันที่ได้เลย) */}
                  <div className="relative flex items-center">
                    <div className="absolute left-3 pointer-events-none text-gray-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      type="date"
                      value={orderDateFilter}
                      onChange={(e) => setOrderDateFilter(e.target.value)}
                      title="เลือกวันที่สั่งซื้อ"
                      className="w-full text-xs py-2 pl-9 pr-8 rounded-xl border border-emerald-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    {orderDateFilter && (
                      <button
                        onClick={() => setOrderDateFilter('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        title="ล้างตัวกรองวันที่"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <div>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="w-full text-xs py-2 px-3 rounded-xl border border-emerald-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="all">สถานะทั้งหมด</option>
                      <option value="pending">⏳ รอตรวจสอบสลิป</option>
                      <option value="paid">✓ ชำระเงินแล้ว</option>
                      <option value="shipped">🚚 จัดส่งแล้ว</option>
                      <option value="editing">✏️ แก้ไขรายการ</option>
                      <option value="cancelled">✕ ยกเลิก</option>
                    </select>
                  </div>

                  {/* Query / Sort Dropdown (มุมขวา) */}
                  <div className="relative flex items-center">
                    <div className="absolute left-3 pointer-events-none text-emerald-700">
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                    <select
                      value={orderSortBy}
                      onChange={(e) => setOrderSortBy(e.target.value as 'date-desc' | 'date-asc' | 'price-desc' | 'price-asc')}
                      className="w-full text-xs py-2 pl-8 pr-3 rounded-xl border border-emerald-200 bg-white text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="date-desc">วันที่: ล่าสุด (ใหม่สุด)</option>
                      <option value="date-asc">วันที่: เก่าสุด</option>
                      <option value="price-desc">ยอดชำระ: มากไปน้อย</option>
                      <option value="price-asc">ยอดชำระ: น้อยไปมาก</option>
                    </select>
                  </div>
                </div>

                {/* Active Filter Badges */}
                {(orderSearchTerm || orderDateFilter || orderStatusFilter !== 'all' || orderSortBy !== 'date-desc') && (
                  <div className="flex items-center gap-2 pt-1 flex-wrap text-xs">
                    <span className="text-gray-400 text-[11px]">ตัวกรองที่เลือก:</span>
                    {orderSearchTerm && (
                      <span className="inline-flex items-center gap-1 bg-white border border-emerald-200 text-emerald-900 px-2 py-0.5 rounded-lg text-[11px]">
                        ค้นหา: &quot;{orderSearchTerm}&quot;
                        <X className="w-3 h-3 cursor-pointer" onClick={() => setOrderSearchTerm('')} />
                      </span>
                    )}
                    {orderDateFilter && (
                      <span className="inline-flex items-center gap-1 bg-white border border-emerald-200 text-emerald-900 px-2 py-0.5 rounded-lg text-[11px]">
                        วันที่: {new Date(orderDateFilter).toLocaleDateString('th-TH')}
                        <X className="w-3 h-3 cursor-pointer" onClick={() => setOrderDateFilter('')} />
                      </span>
                    )}
                    {orderStatusFilter !== 'all' && (
                      <span className="inline-flex items-center gap-1 bg-white border border-emerald-200 text-emerald-900 px-2 py-0.5 rounded-lg text-[11px]">
                        สถานะ: {
                          orderStatusFilter === 'pending' ? 'รอตรวจสอบสลิป' :
                          orderStatusFilter === 'paid' ? 'ชำระเงินแล้ว' :
                          orderStatusFilter === 'shipped' ? 'จัดส่งแล้ว' :
                          orderStatusFilter === 'editing' ? 'แก้ไขรายการ' : 'ยกเลิก'
                        }
                        <X className="w-3 h-3 cursor-pointer" onClick={() => setOrderStatusFilter('all')} />
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setOrderSearchTerm('');
                        setOrderDateFilter('');
                        setOrderStatusFilter('all');
                        setOrderSortBy('date-desc');
                      }}
                      className="text-[11px] text-emerald-700 hover:text-emerald-950 font-bold inline-flex items-center gap-1 ml-auto"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>ล้างตัวกรองทั้งหมด</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-emerald-50/70 border-b border-emerald-100 text-emerald-900 font-bold uppercase">
                    <tr>
                      <th className="py-3.5 px-4">รหัสออเดอร์</th>
                      <th className="py-3.5 px-4">ข้อมูลลูกค้า</th>
                      <th className="py-3.5 px-4">สินค้าที่สั่ง</th>
                      <th className="py-3.5 px-4">ยอดชำระ</th>
                      <th className="py-3.5 px-4">วิธีชำระ</th>
                      <th className="py-3.5 px-4">หลักฐานสลิป</th>
                      <th className="py-3.5 px-4">สถานะคำสั่งซื้อ</th>
                      <th className="py-3.5 px-4">วันที่สั่ง</th>
                      <th className="py-3.5 px-4">วันเวลาจัดส่ง</th>
                      <th className="py-3.5 px-4 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center py-12 text-gray-400">
                          {orders.length === 0
                            ? 'ยังไม่มีคำสั่งซื้อเข้ามา สามารถทดลองสั่งซื้อได้ที่หน้าร้านค้า'
                            : 'ไม่พบคำสั่งซื้อที่ตรงกับเงื่อนไขการค้นหา/ตัวกรอง'}
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-emerald-50/20 transition-colors">
                          {/* Order Code */}
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg text-xs inline-block">
                              {o.order_code || `#${o.id}`}
                            </span>
                          </td>

                          {/* Customer Info (Read-only click to view) */}
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-gray-900">{o.customer_name}</p>
                            <p className="text-gray-500 text-[11px]">{o.customer_phone}</p>
                            <button
                              onClick={() => setSelectedCustomerOrder(o)}
                              className="mt-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline inline-flex items-center gap-1"
                            >
                              <User className="w-3 h-3" />
                              <span>ดูข้อมูลลูกค้า</span>
                            </button>
                          </td>

                          {/* Ordered Items (Read-only click to view) */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5">
                              {Array.isArray(o.items) && o.items.slice(0, 2).map((item, idx) => (
                                <p key={idx} className="text-gray-700 text-[11px] truncate max-w-[190px]">
                                  • {item.name} x {item.quantity}
                                </p>
                              ))}
                              {Array.isArray(o.items) && o.items.length > 2 && (
                                <p className="text-[10px] text-gray-400">
                                  และอีก {o.items.length - 2} รายการ
                                </p>
                              )}
                              <button
                                onClick={() => setSelectedItemsOrder(o)}
                                className="mt-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline inline-flex items-center gap-1"
                              >
                                <FileText className="w-3 h-3" />
                                <span>ดูสินค้าที่สั่ง ({Array.isArray(o.items) ? o.items.length : 0})</span>
                              </button>
                            </div>
                          </td>

                          {/* Total Amount (Formatted with 2 decimals) */}
                          <td className="py-3.5 px-4 font-bold text-emerald-800 text-sm whitespace-nowrap">
                            ฿{Number(o.total_amount).toFixed(2)}
                          </td>

                          {/* Payment Method */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium">
                              PromptPay QR
                            </span>
                          </td>

                          {/* Slip Button */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {o.slip_url ? (
                              <button
                                onClick={() => setSelectedSlipOrder(o)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-semibold text-xs transition-colors shadow-2xs"
                                title="คลิกเพื่อดูรูปสลิป"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>ดูสลิป</span>
                              </button>
                            ) : (
                              <span className="text-gray-400 text-[11px] italic">ไม่มีสลิป</span>
                            )}
                          </td>

                          {/* Status Badge & Dropdown */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1.5 min-w-[130px]">
                              <div>
                                {o.status === 'pending' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 border border-amber-300 text-amber-800">
                                    ⏳ รอตรวจสอบสลิป
                                  </span>
                                ) : o.status === 'paid' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 border border-emerald-300 text-emerald-800">
                                    ✓ ชำระเงินแล้ว
                                  </span>
                                ) : o.status === 'shipped' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 border border-blue-300 text-blue-800">
                                    🚚 จัดส่งแล้ว
                                  </span>
                                ) : o.status === 'editing' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 border border-purple-300 text-purple-800">
                                    ✏️ แก้ไขรายการ
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-red-50 border border-red-300 text-red-700">
                                    ✕ ยกเลิก
                                  </span>
                                )}
                              </div>

                              {o.status_note && (
                                <button
                                  type="button"
                                  onClick={() => handleStatusChangeRequest(o, o.status)}
                                  className="text-[10px] text-left text-gray-600 bg-gray-50 hover:bg-emerald-50 hover:text-emerald-800 border border-gray-200 hover:border-emerald-300 p-1.5 rounded-lg transition-colors block max-w-[170px]"
                                  title="คลิกเพื่อดูหรือแก้ไขรายละเอียด"
                                >
                                  <span className="font-bold text-gray-500">หมายเหตุ:</span>{' '}
                                  <span className="truncate inline-block max-w-[105px] align-bottom">
                                    {o.status_note}
                                  </span>
                                </button>
                              )}

                              <select
                                value={o.status}
                                onChange={async (e) => {
                                  const nextStatus = e.target.value;
                                  if (nextStatus === o.status) return;
                                  await handleStatusChangeRequest(o, nextStatus);
                                }}
                                className="text-[11px] py-1 px-2 rounded-lg font-medium border border-gray-200 bg-white text-gray-700 hover:border-emerald-300 focus:outline-none"
                              >
                                <option value="pending">รอตรวจสอบสลิป (Pending)</option>
                                <option value="paid">ชำระเงินแล้ว (Paid)</option>
                                <option value="shipped">จัดส่งแล้ว (Shipped)</option>
                                <option value="editing">แก้ไขรายการ (Editing)</option>
                                <option value="cancelled">ยกเลิก (Cancelled)</option>
                              </select>
                            </div>
                          </td>

                          {/* Order Date */}
                          <td className="py-3.5 px-4 text-gray-500 text-[11px] whitespace-nowrap">
                            {o.created_at ? (
                              <div>
                                <p>{new Date(o.created_at).toLocaleDateString('th-TH')}</p>
                                <p className="text-[10px] text-gray-400">
                                  {new Date(o.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                                </p>
                              </div>
                            ) : (
                              '-'
                            )}
                          </td>

                          {/* Shipped Date & Time (วันเวลาที่จัดส่ง) */}
                          <td className="py-3.5 px-4 text-gray-600 text-[11px] whitespace-nowrap">
                            {o.shipped_at ? (
                              <button
                                type="button"
                                onClick={() => handleEditShippedAt(o)}
                                className="flex items-center gap-1.5 p-1.5 rounded-lg hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-colors text-left group"
                                title="คลิกเพื่อแก้ไขวันเวลาจัดส่ง"
                              >
                                <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                                  <Truck className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <p className="font-bold text-blue-900 group-hover:underline">
                                    {new Date(o.shipped_at).toLocaleDateString('th-TH')}
                                  </p>
                                  <p className="text-[10px] text-blue-600 font-mono">
                                    {new Date(o.shipped_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                                  </p>
                                </div>
                              </button>
                            ) : o.status === 'shipped' ? (
                              <button
                                type="button"
                                onClick={() => handleEditShippedAt(o)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline bg-blue-50 px-2 py-1 rounded-md"
                                title="คลิกเพื่อระบุวันเวลาจัดส่ง"
                              >
                                <Truck className="w-3 h-3" />
                                <span>ระบุวันเวลา</span>
                              </button>
                            ) : (
                              <span className="text-gray-400 text-[11px]">-</span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {o.slip_url && (
                                <button
                                  onClick={() => setSelectedSlipOrder(o)}
                                  className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                                  title="ดูสลิปโอนเงิน"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => setSelectedCustomerOrder(o)}
                                className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                                title="ดูข้อมูลลูกค้า"
                              >
                                <User className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setSelectedItemsOrder(o)}
                                className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                                title="ดูรายการสินค้าที่สั่ง"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              {o.status === 'pending' && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(o.id, 'paid')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition-colors shadow-2xs"
                                  title="กดเปลี่ยนสถานะเป็นชำระเงินแล้ว"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>ชำระแล้ว</span>
                                </button>
                              )}
                              {o.status === 'editing' && (
                                <button
                                  onClick={() => handleStatusChangeRequest(o, 'editing')}
                                  className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                                  title="ดูหรือแก้ไขรายละเอียด"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>รายละเอียด</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: ADMIN USERS CRUD MANAGEMENT (No email) */}
        {/* ======================================================== */}
        {activeTab === 'admins' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-emerald-100 shadow-sm">
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>รายชื่อผู้มีสิทธิ์เข้าถึงระบบหลังบ้าน</span>
                </h3>
                <p className="text-xs text-gray-500">
                  สามารถเพิ่ม ลบ หรือแก้ไขข้อมูลบัญชีผู้ดูแลระบบได้จากหน้านี้
                </p>
              </div>

              <button
                onClick={handleOpenCreateAdmin}
                className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มผู้ดูแลระบบคนใหม่</span>
              </button>
            </div>

            <div className="card-nature bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-emerald-50/70 border-b border-emerald-100 text-emerald-900 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">ชื่อ-นามสกุล</th>
                      <th className="py-3.5 px-4">Username (ID)</th>
                      <th className="py-3.5 px-4">ระดับสิทธิ์ (Role)</th>
                      <th className="py-3.5 px-4">วันที่สร้าง</th>
                      <th className="py-3.5 px-4 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {adminUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-emerald-50/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-gray-900 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                            {user.name ? user.name[0] : 'U'}
                          </div>
                          <span>{user.name}</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                          @{user.username}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              user.role === 'superadmin'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-400 text-[11px]">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString('th-TH') : '-'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenEditAdmin(user)}
                              className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 rounded-lg transition-colors"
                              title="แก้ไขข้อมูลผู้ดูแล"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            {/* Do not allow deleting superadmin 'admin' */}
                            {user.username !== 'admin' && (
                              <button
                                onClick={() => handleOpenDeleteAdmin(user)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                title="ลบผู้ดูแล"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: DATABASE ARCHITECTURE */}
        {/* ======================================================== */}
        {activeTab === 'database' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card-nature p-6 bg-white space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-700">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">การเชื่อมต่อ PostgreSQL</h3>
                  <p className="text-xs text-emerald-700">สถานะ: เชื่อมต่อสำเร็จและทำงานปกติ</p>
                </div>
              </div>

              <div className="space-y-2 text-xs bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 font-mono">
                <p><span className="text-gray-500">User:</span> postgres</p>
                <p><span className="text-gray-500">Password:</span> 1234</p>
                <p><span className="text-gray-500">Host:</span> localhost:5432</p>
                <p><span className="text-gray-500">Database:</span> db_for_next</p>
                <p><span className="text-gray-500">Admin Initial ID:</span> admin / password: 1234</p>
              </div>

              <div className="text-xs text-gray-600 leading-relaxed">
                ระบบจัดการสิทธิ์ผู้ดูแลระบบปลอดภัยด้วยการเข้ารหัสรหัสผ่าน bcrypt พร้อมระบบจำลองสิทธิ์การเข้าถึงอย่างรัดกุม
              </div>
            </div>

            <div className="card-nature p-6 bg-white space-y-4">
              <h3 className="font-bold text-gray-900 text-base">โครงสร้างตาราง (Tables Schema)</h3>
              <ul className="space-y-3 text-xs text-gray-600">
                <li className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="font-bold text-emerald-800 mb-1">1. admin_users (ตารางผู้ดูแลระบบ)</p>
                  <p className="font-mono text-[11px] text-gray-500">
                    id, username, password_hash, name, role, created_at
                  </p>
                </li>
                <li className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="font-bold text-emerald-800 mb-1">2. products</p>
                  <p className="font-mono text-[11px] text-gray-500">
                    id, name, slug, description, price, stock, image_url, badge, rating, created_at
                  </p>
                </li>
                <li className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="font-bold text-emerald-800 mb-1">3. orders</p>
                  <p className="font-mono text-[11px] text-gray-500">
                    id, customer_name, customer_phone, customer_address, items, total_amount, status
                  </p>
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => !submitting && setIsFormModalOpen(false)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 animate-fade-in">
              <form onSubmit={handleFormSubmit} className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {editingProduct ? 'แก้ไขข้อมูลสินค้า (Update)' : 'เพิ่มสินค้าใหม่ (Create)'}
                    </h3>
                    <p className="text-xs text-emerald-700">กรอกข้อมูลสินค้าลงสู่ฐานข้อมูล PostgreSQL</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="text-gray-400 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">ชื่อสินค้า *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="เช่น ชาดอกลาเวนเดอร์ออร์แกนิค"
                      className="input-nature"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">หมวดหมู่ *</label>
                      <select
                        value={formData.category_id}
                        onChange={(e) => {
                          const catId = Number(e.target.value);
                          const cat = categories.find((c) => c.id === catId);
                          setFormData({
                            ...formData,
                            category_id: catId,
                            category_name: cat ? cat.name : '',
                          });
                        }}
                        className="input-nature"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">ป้ายกำกับ (Badge)</label>
                      <select
                        value={formData.badge}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        className="input-nature"
                      >
                        <option value="">ไม่มีป้าย</option>
                        <option value="ขายดี">ขายดี</option>
                        <option value="ออร์แกนิค 100%">ออร์แกนิค 100%</option>
                        <option value="มาใหม่">มาใหม่</option>
                        <option value="แนะนำ">แนะนำ</option>
                        <option value="ลดราคาพิเศษ">ลดราคาพิเศษ</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">ราคาขาย (฿) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="290"
                        className="input-nature"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">ราคาเต็ม (฿)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.original_price}
                        onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                        placeholder="350"
                        className="input-nature"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">จำนวนสต็อก *</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: Math.max(0, parseInt(e.target.value) || 0) })}
                        className="input-nature"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">URL รูปภาพ *</label>
                    <input
                      type="url"
                      required
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="https://..."
                      className="input-nature mb-2"
                    />

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-gray-400">เลือกรูปตัวอย่างด่วน:</span>
                      {sampleImages.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setFormData({ ...formData, image_url: img.url })}
                          className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200 transition-colors"
                        >
                          {img.label}
                        </button>
                      ))}
                    </div>

                    {formData.image_url && (
                      <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-emerald-100 bg-emerald-50">
                        <img
                          src={formData.image_url}
                          alt="preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">รายละเอียดสินค้า</label>
                    <textarea
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="อธิบายสรรพคุณ วิธีใช้..."
                      className="input-nature resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-emerald-100">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="btn-outline text-xs py-2 px-4"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary text-xs py-2 px-5 flex items-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingProduct ? 'บันทึกการแก้ไข' : 'บันทึกสินค้าใหม่'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT ADMIN USER MODAL (No email) */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => !submitting && setIsAdminModalOpen(false)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 animate-fade-in">
              <form onSubmit={handleAdminFormSubmit} className="p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {editingAdmin ? 'แก้ไขข้อมูลผู้ดูแลระบบ' : 'เพิ่มผู้ดูแลระบบคนใหม่'}
                    </h3>
                    <p className="text-xs text-emerald-700">กำหนดชื่อผู้ใช้และสิทธิ์การเข้าถึงหลังบ้าน</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAdminModalOpen(false)}
                    className="text-gray-400 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      ชื่อ-นามสกุล / ชื่อเรียก *
                    </label>
                    <input
                      type="text"
                      required
                      value={adminFormData.name}
                      onChange={(e) => setAdminFormData({ ...adminFormData, name: e.target.value })}
                      placeholder="เช่น สมชาย ใจดี"
                      className="input-nature"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Username (สำหรับ Login) *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!!editingAdmin}
                      value={adminFormData.username}
                      onChange={(e) => setAdminFormData({ ...adminFormData, username: e.target.value })}
                      placeholder="เช่น somchai_admin"
                      className="input-nature disabled:bg-gray-100 disabled:text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      {editingAdmin ? 'รหัสผ่านใหม่ (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)' : 'รหัสผ่าน *'}
                    </label>
                    <input
                      type="password"
                      required={!editingAdmin}
                      value={adminFormData.password}
                      onChange={(e) => setAdminFormData({ ...adminFormData, password: e.target.value })}
                      placeholder={editingAdmin ? '•••••••• (เว้นว่างไว้เพื่อใช้รหัสเดิม)' : 'ระบุรหัสผ่านอย่างน้อย 4 ตัวอักษร'}
                      className="input-nature"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      ระดับสิทธิ์ (Role)
                    </label>
                    <select
                      value={adminFormData.role}
                      onChange={(e) => setAdminFormData({ ...adminFormData, role: e.target.value })}
                      className="input-nature"
                    >
                      <option value="admin">Admin (จัดการสินค้าและออเดอร์)</option>
                      <option value="superadmin">Super Admin (สิทธิ์สูงสุด)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-emerald-100">
                  <button
                    type="button"
                    onClick={() => setIsAdminModalOpen(false)}
                    className="btn-outline text-xs py-2 px-3"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingAdmin ? 'บันทึกการแก้ไข' : 'เพิ่มผู้ดูแล'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ADMIN MODAL */}
      {isDeleteAdminModalOpen && adminToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => !submitting && setIsDeleteAdminModalOpen(false)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-emerald-100 animate-fade-in text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-base font-bold text-gray-900">ยืนยันการลบผู้ดูแลระบบ</h3>
                <p className="text-xs text-gray-500 mt-1">
                  คุณแน่ใจหรือไม่ว่าต้องการลบ &quot;{adminToDelete.name}&quot; (@{adminToDelete.username}) ออกจากระบบ?
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setIsDeleteAdminModalOpen(false)}
                  disabled={submitting}
                  className="btn-outline text-xs py-2 px-4"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleConfirmDeleteAdmin}
                  disabled={submitting}
                  className="btn-danger text-xs py-2 px-4 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>ยืนยันการลบ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE PRODUCT MODAL */}
      {isDeleteModalOpen && productToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => !submitting && setIsDeleteModalOpen(false)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-emerald-100 animate-fade-in text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-base font-bold text-gray-900">ยืนยันการลบสินค้า</h3>
                <p className="text-xs text-gray-500 mt-1">
                  คุณแน่ใจหรือไม่ว่าต้องการลบ &quot;{productToDelete.name}&quot; ออกจากฐานข้อมูล?
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={submitting}
                  className="btn-outline text-xs py-2 px-4"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={submitting}
                  className="btn-danger text-xs py-2 px-4 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>ยืนยันการลบ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SLIP PREVIEW MODAL */}
      {selectedSlipOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedSlipOrder(null)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden animate-fade-in my-8">
              {/* Header */}
              <div className="p-5 border-b border-emerald-100 bg-emerald-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-xs">
                    PP
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">หลักฐานการโอนเงิน (สลิป PromptPay)</h3>
                    <p className="text-xs text-gray-500 font-mono">
                      ออเดอร์: {selectedSlipOrder.order_code || `#${selectedSlipOrder.id}`} • ฿{Number(selectedSlipOrder.total_amount).toFixed(2)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedSlipOrder(null)}
                  className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Slip Image View */}
              <div className="p-6">
                <div className="w-full max-h-[55vh] overflow-auto rounded-2xl border border-emerald-100 bg-gray-50 flex items-center justify-center p-2 shadow-inner">
                  {selectedSlipOrder.slip_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedSlipOrder.slip_url}
                      alt={`สลิปคำสั่งซื้อ ${selectedSlipOrder.order_code || selectedSlipOrder.id}`}
                      className="max-h-[50vh] w-auto max-w-full object-contain rounded-xl shadow-xs"
                    />
                  ) : (
                    <p className="text-gray-400 py-12 text-xs">ไม่พบรูปภาพสลิปในระบบ</p>
                  )}
                </div>

                {/* Details summary */}
                <div className="mt-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs space-y-2">
                  <div className="flex justify-between items-center text-gray-600">
                    <span>ยอดชำระที่ต้องตรวจสอบ (ทศนิยม):</span>
                    <span className="font-extrabold text-emerald-800 text-sm">
                      ฿{Number(selectedSlipOrder.total_amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                    <span>ผู้สั่งซื้อ:</span>
                    <span className="font-semibold text-gray-900">
                      {selectedSlipOrder.customer_name} ({selectedSlipOrder.customer_phone})
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                    <span>สถานะปัจจุบัน:</span>
                    <span
                      className={`font-bold px-2.5 py-0.5 rounded-full text-[11px] ${
                        selectedSlipOrder.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedSlipOrder.status === 'shipped'
                          ? 'bg-blue-100 text-blue-800'
                          : selectedSlipOrder.status === 'editing'
                          ? 'bg-purple-100 text-purple-800'
                          : selectedSlipOrder.status === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {selectedSlipOrder.status === 'paid'
                        ? '✓ ชำระเงินแล้ว (Paid)'
                        : selectedSlipOrder.status === 'shipped'
                        ? '🚚 จัดส่งแล้ว (Shipped)'
                        : selectedSlipOrder.status === 'editing'
                        ? '✏️ แก้ไขรายการ (Editing)'
                        : selectedSlipOrder.status === 'cancelled'
                        ? '✕ ยกเลิก (Cancelled)'
                        : '⏳ รอตรวจสอบสลิป (Pending)'}
                    </span>
                  </div>

                  {selectedSlipOrder.shipped_at && (
                    <div className="flex justify-between items-center text-blue-900 pt-1 border-t border-emerald-100">
                      <span className="font-semibold text-gray-600">วันเวลาจัดส่งสินค้า:</span>
                      <span className="font-bold flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-blue-600" />
                        <span>{new Date(selectedSlipOrder.shipped_at).toLocaleString('th-TH')}</span>
                      </span>
                    </div>
                  )}

                  {selectedSlipOrder.status_note && (
                    <div className="pt-2 border-t border-emerald-100 flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-gray-500">
                        รายละเอียด / สาเหตุ ({selectedSlipOrder.status === 'editing' ? 'แก้ไขรายการ' : 'ยกเลิก'}):
                      </span>
                      <p className="bg-white p-2 rounded-xl border border-emerald-200 text-gray-800 leading-relaxed whitespace-pre-wrap">
                        {selectedSlipOrder.status_note}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-emerald-100 bg-gray-50/80 flex items-center justify-between gap-3">
                {selectedSlipOrder.slip_url ? (
                  <a
                    href={selectedSlipOrder.slip_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>เปิดภาพเต็ม</span>
                  </a>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedSlipOrder(null)}
                    className="btn-outline text-xs py-2 px-4"
                  >
                    ปิด
                  </button>
                  {selectedSlipOrder.status === 'pending' && (
                    <>
                      <button
                        onClick={async () => {
                          const updated = await handleStatusChangeRequest(selectedSlipOrder, 'editing');
                          if (updated) setSelectedSlipOrder(null);
                        }}
                        className="px-3 py-2 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors"
                      >
                        ✏️ แจ้งแก้ไขรายการ
                      </button>
                      <button
                        onClick={async () => {
                          const updated = await handleStatusChangeRequest(selectedSlipOrder, 'cancelled');
                          if (updated) setSelectedSlipOrder(null);
                        }}
                        className="px-3 py-2 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                      >
                        ✕ ยกเลิก
                      </button>
                      <button
                        onClick={async () => {
                          await handleUpdateOrderStatus(selectedSlipOrder.id, 'paid');
                          setSelectedSlipOrder((prev) => (prev ? { ...prev, status: 'paid' } : null));
                        }}
                        className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>ยืนยันยอดเงิน (ชำระแล้ว)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER DETAILS MODAL (READ-ONLY) */}
      {selectedCustomerOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedCustomerOrder(null)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden animate-fade-in my-8">
              {/* Header */}
              <div className="p-5 border-b border-emerald-100 bg-emerald-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    <User className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">ข้อมูลลูกค้า (อ่านอย่างเดียว)</h3>
                    <p className="text-xs text-gray-500 font-mono">
                      ออเดอร์: {selectedCustomerOrder.order_code || `#${selectedCustomerOrder.id}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomerOrder(null)}
                  className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/80 space-y-3 text-xs">
                  <div>
                    <span className="text-[11px] font-semibold text-gray-400 block mb-0.5">ชื่อ-นามสกุล ผู้รับ</span>
                    <p className="font-bold text-gray-900 text-sm">{selectedCustomerOrder.customer_name}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <span className="text-[11px] font-semibold text-gray-400 block mb-0.5">เบอร์โทรศัพท์ติดต่อ</span>
                    <p className="font-bold text-emerald-800 text-sm">{selectedCustomerOrder.customer_phone}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <span className="text-[11px] font-semibold text-gray-400 block mb-0.5">ที่อยู่สำหรับจัดส่งสินค้า</span>
                    <p className="text-gray-700 leading-relaxed font-medium">{selectedCustomerOrder.customer_address}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-200 flex justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-gray-400 block mb-0.5">วันที่ทำรายการ</span>
                      <p className="text-gray-700">
                        {selectedCustomerOrder.created_at ? new Date(selectedCustomerOrder.created_at).toLocaleString('th-TH') : '-'}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-semibold text-gray-400 block mb-0.5">ยอดรวมสุทธิ</span>
                      <p className="font-extrabold text-emerald-700 text-sm">
                        ฿{Number(selectedCustomerOrder.total_amount).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {selectedCustomerOrder.shipped_at && (
                    <div className="pt-2 border-t border-gray-200 flex justify-between items-center text-blue-900">
                      <span className="text-[11px] font-semibold text-gray-500">วันเวลาที่จัดส่งสินค้า:</span>
                      <span className="font-bold flex items-center gap-1 text-xs">
                        <Truck className="w-3.5 h-3.5 text-blue-600" />
                        <span>{new Date(selectedCustomerOrder.shipped_at).toLocaleString('th-TH')}</span>
                      </span>
                    </div>
                  )}

                  {selectedCustomerOrder.status_note && (
                    <div className="pt-2 border-t border-gray-200">
                      <span className="text-[11px] font-semibold text-gray-400 block mb-1">
                        รายละเอียด / หมายเหตุ ({selectedCustomerOrder.status === 'editing' ? 'แก้ไขรายการ' : selectedCustomerOrder.status === 'cancelled' ? 'ยกเลิก' : 'สถานะ'})
                      </span>
                      <p className="p-2.5 bg-purple-50/60 border border-purple-200/80 rounded-xl text-purple-950 font-medium leading-relaxed whitespace-pre-wrap">
                        {selectedCustomerOrder.status_note}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                  <span>🔒</span>
                  <span>ข้อมูลนี้เป็นบันทึกคำสั่งซื้อของลูกค้า สามารถดูข้อมูลได้อย่างเดียวและไม่สามารถแก้ไขได้</span>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-emerald-100 bg-gray-50/80 flex justify-end">
                <button
                  onClick={() => setSelectedCustomerOrder(null)}
                  className="btn-primary text-xs py-2 px-5"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ORDERED ITEMS MODAL (READ-ONLY) */}
      {selectedItemsOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-emerald-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedItemsOrder(null)}
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden animate-fade-in my-8">
              {/* Header */}
              <div className="p-5 border-b border-emerald-100 bg-emerald-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    <FileText className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">รายการสินค้าที่สั่งซื้อ (อ่านอย่างเดียว)</h3>
                    <p className="text-xs text-gray-500 font-mono">
                      ออเดอร์: {selectedItemsOrder.order_code || `#${selectedItemsOrder.id}`} • ลูกค้า: {selectedItemsOrder.customer_name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedItemsOrder(null)}
                  className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="p-6 space-y-4">
                <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                  {Array.isArray(selectedItemsOrder.items) && selectedItemsOrder.items.length > 0 ? (
                    selectedItemsOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl border border-emerald-100 bg-emerald-50/30 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-12 h-12 rounded-xl object-cover border border-emerald-100 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold text-xs">
                              {idx + 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 text-xs truncate">{item.name}</p>
                            <p className="text-[11px] text-gray-500">
                              ฿{Number(item.price).toLocaleString()} × {item.quantity} ชิ้น
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-extrabold text-emerald-700 text-sm">
                            ฿{(Number(item.price) * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-8 text-xs text-gray-400">ไม่มีข้อมูลรายการสินค้า</p>
                  )}
                </div>

                {/* Total Summary */}
                {selectedItemsOrder.shipped_at && (
                  <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-2xl text-xs text-blue-900 flex items-center justify-between">
                    <span className="font-semibold text-gray-600 flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-blue-600" />
                      <span>วันเวลาที่จัดส่งสินค้า:</span>
                    </span>
                    <span className="font-bold text-blue-900">
                      {new Date(selectedItemsOrder.shipped_at).toLocaleString('th-TH')}
                    </span>
                  </div>
                )}

                {selectedItemsOrder.status_note && (
                  <div className="p-3.5 bg-purple-50/70 border border-purple-200/80 rounded-2xl text-xs space-y-1">
                    <span className="font-bold text-purple-950 block">
                      📝 รายละเอียดการ{selectedItemsOrder.status === 'editing' ? 'แก้ไขรายการ' : selectedItemsOrder.status === 'cancelled' ? 'ยกเลิกคำสั่งซื้อ' : 'บันทึก'}:
                    </span>
                    <p className="text-purple-900 font-medium whitespace-pre-wrap leading-relaxed">
                      {selectedItemsOrder.status_note}
                    </p>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-gray-600">
                    <span>จำนวนรายการทั้งหมด:</span>
                    <span className="font-bold text-gray-900">{Array.isArray(selectedItemsOrder.items) ? selectedItemsOrder.items.length : 0} รายการ</span>
                  </div>
                  <div className="flex justify-between text-gray-800 font-extrabold text-sm pt-2 border-t border-gray-200">
                    <span>ยอดชำระสุทธิทั้งสิ้น:</span>
                    <span className="text-emerald-700">฿{Number(selectedItemsOrder.total_amount).toFixed(2)}</span>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                  <span>🔒</span>
                  <span>รายการสินค้าที่สั่งซื้อเป็นประวัติคำสั่งซื้อ สามารถดูได้อย่างเดียวและไม่สามารถแก้ไขได้</span>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-emerald-100 bg-gray-50/80 flex justify-end">
                <button
                  onClick={() => setSelectedItemsOrder(null)}
                  className="btn-primary text-xs py-2 px-5"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
