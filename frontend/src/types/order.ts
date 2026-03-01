// src/types/order.ts
import { Product } from './product';

export interface OrderItem {
  id: number;
  order_id: string;
  product_id: string;
  price: number;
  quantity: number;
  product: Product;
}

export interface Order {
  id: string;
  user_id: string;
  invoice_number: string;
  status: string;
  total_amount: number;
  shipping_address: string;
  created_at: string;
  items: OrderItem[];
}

export interface OrderResponse {
  data: Order[];
}