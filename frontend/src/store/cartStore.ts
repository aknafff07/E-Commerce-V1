// src/store/cartStore.ts
import { create } from 'zustand';

interface CartState {
  cartCount: number;
  setCartCount: (count: number) => void;
  incrementCart: (amount?: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  cartCount: 0,
  setCartCount: (count) => set({ cartCount: count }),
  incrementCart: (amount = 1) => set((state) => ({ cartCount: state.cartCount + amount })),
  clearCart: () => set({ cartCount: 0 }),
}));