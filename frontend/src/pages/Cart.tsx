// src/pages/Cart.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, ArrowRight, ShoppingBag, Minus, Plus } from 'lucide-react';
import api from '../services/api';
import type { CartResponse } from '../types/cart';
import { formatRupiah } from '../utils/format';
import { useCartStore } from '../store/cartStore';
import { Button } from '../components/ui/button';

export default function Cart() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clearCart, setCartCount } = useCartStore();
  
  const [shippingAddress, setShippingAddress] = useState('');

  // 1. Fetch data keranjang
  const { data: cart, isLoading, isError } = useQuery({
    queryKey: ['myCart'],
    queryFn: async () => {
      try {
        const response = await api.get<CartResponse>('/cart');
        return response.data.data;
      } catch (error: any) {
        if (error.response?.status === 404) return null;
        throw error;
      }
    },
    retry: false,
  });

  // Sinkronisasi angka keranjang di Header (Zustand) dengan data dari database
  useEffect(() => {
    if (cart && cart.items) {
      const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalItems);
    } else {
      setCartCount(0);
    }
  }, [cart, setCartCount]);

  // 2. Mutasi Update Kuantitas
  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: number, quantity: number }) => {
      await api.put(`/cart/${itemId}`, { quantity });
    },
    onSuccess: () => {
      // Refresh keranjang secara otomatis tanpa reload halaman
      queryClient.invalidateQueries({ queryKey: ['myCart'] });
    }
  });

  // 3. Mutasi Hapus Item
  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      await api.delete(`/cart/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myCart'] });
    }
  });

  // 4. Mutasi Checkout
  const checkoutMutation = useMutation({
    mutationFn: async (address: string) => {
      await api.post('/checkout', { shipping_address: address });
    },
    onSuccess: () => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['myCart'] });
      alert('Checkout berhasil! Pesanan Anda sedang diproses.');
      navigate('/'); 
    }
  });

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingAddress.trim()) {
      alert('Mohon isi alamat pengiriman dengan lengkap.');
      return;
    }
    checkoutMutation.mutate(shippingAddress);
  };

  const totalAmount = cart?.items?.reduce((sum, item) => sum + (item.product.price * item.quantity), 0) || 0;

  if (isLoading) return <div className="flex justify-center py-20 text-zinc-500">Memuat isi keranjang...</div>;
  if (isError) return <div className="text-center py-20 text-red-500">Terjadi kesalahan sistem.</div>;

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 mb-6">
          <ShoppingBag size={24} className="text-zinc-400" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 mb-2">Keranjang Belanja Kosong</h2>
        <p className="text-zinc-500 mb-8">Anda belum menambahkan produk apa pun ke dalam keranjang.</p>
        <Button onClick={() => navigate('/')} className="bg-zinc-900 hover:bg-zinc-800">
          Mulai Belanja
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-black tracking-tight text-zinc-900 mb-10">KERANJANG BELANJA</h1>

      <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
        <section className="lg:col-span-7">
          <ul className="border-t border-b border-zinc-200 divide-y divide-zinc-200">
            {cart.items.map((item) => (
              <li key={item.id} className="flex py-6 sm:py-8">
                {/* Gambar */}
                <div className="flex-shrink-0 w-24 h-32 sm:w-32 sm:h-40 border border-zinc-200 rounded-md overflow-hidden bg-zinc-100">
                  {item.product.images && item.product.images.length > 0 ? (
                    <img src={`http://localhost:8080${item.product.images[0].image_url}`} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs">No Img</div>
                  )}
                </div>

                {/* Detail */}
                <div className="ml-4 flex-1 flex flex-col justify-between sm:ml-6">
                  <div className="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                    <div>
                      <h3 className="text-sm font-bold text-zinc-900 uppercase">{item.product.name}</h3>
                      <p className="mt-2 text-sm font-medium text-zinc-900">{formatRupiah(item.product.price)}</p>
                    </div>

                    <div className="mt-4 sm:mt-0 sm:pr-9 flex flex-col items-start sm:items-end gap-3">
                      
                      {/* KONTROL KUANTITAS BARU */}
                      <div className="flex items-center border border-zinc-300 rounded-md h-8">
                        <button 
                          onClick={() => updateQuantityMutation.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
                          disabled={updateQuantityMutation.isPending || deleteItemMutation.isPending}
                          className="px-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 h-full rounded-l-md transition-colors"
                        ><Minus size={14} /></button>
                        
                        <span className="w-8 text-center text-sm font-medium text-zinc-900">
                          {item.quantity}
                        </span>
                        
                        <button 
                          onClick={() => updateQuantityMutation.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                          disabled={item.quantity >= item.product.stock || updateQuantityMutation.isPending}
                          className="px-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 h-full rounded-r-md transition-colors"
                        ><Plus size={14} /></button>
                      </div>

                      {/* TOMBOL HAPUS ITEM BARU */}
                      <button 
                        type="button" 
                        onClick={() => deleteItemMutation.mutate(item.id)}
                        disabled={deleteItemMutation.isPending}
                        className="text-sm font-medium text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
                      >
                        <Trash2 size={16} /> <span className="hidden sm:inline">Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ... (Section Ringkasan dan Form Checkout Tetap Sama) ... */}
        <section className="mt-16 bg-zinc-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8 lg:mt-0 lg:col-span-5 border border-zinc-200">
          <h2 className="text-lg font-bold text-zinc-900 mb-6">Ringkasan Pesanan</h2>
          <dl className="space-y-4 text-sm text-zinc-600 mb-6 border-b border-zinc-200 pb-6">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="font-medium text-zinc-900">{formatRupiah(totalAmount)}</dd>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-zinc-200">
              <dt className="text-base font-bold text-zinc-900">Total Harga</dt>
              <dd className="text-xl font-black text-zinc-900">{formatRupiah(totalAmount)}</dd>
            </div>
          </dl>
          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <textarea
                required rows={3}
                value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:ring-zinc-900"
                placeholder="Alamat Pengiriman Lengkap..."
              />
            </div>
            <Button type="submit" disabled={checkoutMutation.isPending || updateQuantityMutation.isPending} className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-6 flex justify-center items-center gap-2 font-bold text-base">
              {checkoutMutation.isPending ? 'Memproses...' : <>Checkout Sekarang <ArrowRight size={18} /></>}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}