// src/types/cart.ts
import { Product } from './product';

export interface CartItem {
  id: number;
  cart_id: string;
  product_id: string;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
}

export interface CartResponse {
  data: Cart;
}