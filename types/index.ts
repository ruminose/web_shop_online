export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number | string;
  original_price?: number | string | null;
  category_id?: number | null;
  category_name?: string;
  stock: number;
  image_url: string;
  badge?: string | null;
  rating?: number;
  reviews_count?: number;
  is_featured?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  created_at?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: number;
  order_code?: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  items: CartItem[];
  total_amount: number | string;
  status: 'pending' | 'paid' | 'shipped' | 'cancelled' | 'editing';
  payment_method: string;
  slip_url?: string | null;
  status_note?: string | null;
  shipped_at?: string | null;
  created_at: string;
}
