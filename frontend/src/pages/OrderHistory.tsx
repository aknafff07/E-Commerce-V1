// src/pages/OrderHistory.tsx
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Package, ArrowRight, ShoppingBag } from 'lucide-react';
import api from '../services/api';
import type { OrderResponse } from '../types/order';
import { formatRupiah } from '../utils/format';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export default function OrderHistory() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  // Jika belum login, jangan izinkan akses halaman ini
  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  // Fetch riwayat pesanan khusus user yang sedang login
  const { data: orders, isLoading, isError } = useQuery({
    queryKey: ['myOrders'],
    queryFn: async () => {
      const response = await api.get<OrderResponse>('/orders');
      return response.data.data;
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="text-yellow-700 bg-yellow-50 border-yellow-200">Menunggu Pembayaran</Badge>;
      case 'paid': return <Badge variant="outline" className="text-blue-700 bg-blue-50 border-blue-200">Sudah Dibayar</Badge>;
      case 'shipped': return <Badge variant="outline" className="text-purple-700 bg-purple-50 border-purple-200">Dalam Pengiriman</Badge>;
      case 'completed': return <Badge variant="outline" className="text-green-700 bg-green-50 border-green-200">Selesai</Badge>;
      case 'cancelled': return <Badge variant="outline" className="text-red-700 bg-red-50 border-red-200">Dibatalkan</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) return <div className="flex justify-center py-20 text-zinc-500">Memuat riwayat pesanan...</div>;
  if (isError) return <div className="text-center py-20 text-red-500">Terjadi kesalahan sistem saat memuat data.</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Package size={28} className="text-zinc-900" />
        <h1 className="text-3xl font-black tracking-tight text-zinc-900 uppercase">Riwayat Pesanan</h1>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 mb-6">
            <ShoppingBag size={24} className="text-zinc-400" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 mb-2">Belum Ada Pesanan</h2>
          <p className="text-zinc-500 mb-6">Anda belum pernah melakukan transaksi di toko kami.</p>
          <Button onClick={() => navigate('/')} className="bg-zinc-900 hover:bg-zinc-800">
            Mulai Belanja
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              
              {/* Header Kartu Pesanan */}
              <div className="bg-zinc-50 border-b border-zinc-200 px-6 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div>
                  <p className="text-sm text-zinc-500 font-medium">Nomor Invoice</p>
                  <p className="font-bold text-zinc-900 tracking-wide">{order.invoice_number}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm text-zinc-500 font-medium">Tanggal</p>
                    <p className="text-sm font-medium text-zinc-900">
                      {new Date(order.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              </div>

              {/* Daftar Barang dalam Pesanan */}
              <div className="px-6 py-4">
                <ul className="divide-y divide-zinc-100">
                  {order.items.map((item) => (
                    <li key={item.id} className="py-4 flex gap-4 items-center">
                      <div className="w-16 h-16 bg-zinc-100 rounded-md overflow-hidden border border-zinc-200 flex-shrink-0">
                        {item.product.images && item.product.images.length > 0 ? (
                           <img src={`http://localhost:8080${item.product.images[0].image_url}`} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                           <div className="w-full h-full flex justify-center items-center text-[10px] text-zinc-400">No Img</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm text-zinc-900">{item.product.name}</h4>
                        <p className="text-xs text-zinc-500">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-zinc-900">{formatRupiah(item.price * item.quantity)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Kartu Pesanan */}
              <div className="bg-zinc-50 border-t border-zinc-200 px-6 py-4 flex justify-between items-center">
                <p className="text-sm text-zinc-500">Total Belanja</p>
                <p className="text-lg font-black text-zinc-900">{formatRupiah(order.total_amount)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}