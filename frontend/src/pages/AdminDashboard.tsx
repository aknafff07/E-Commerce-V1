// src/pages/AdminDashboard.tsx
import { useQuery } from '@tanstack/react-query';
import { DollarSign, ShoppingBag, Users } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import api from '../services/api';
import type { DashboardResponse } from '../types/dashboard';
import { formatRupiah } from '../utils/format';

export default function AdminDashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await api.get<DashboardResponse>('/admin/dashboard');
      return response.data.data;
    },
  });

  if (isLoading) {
    return <div className="flex justify-center items-center h-full text-zinc-500">Memuat data analitik...</div>;
  }

  if (isError || !data) {
    return <div className="text-red-500 p-8">Gagal memuat data dashboard. Pastikan server berjalan.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Overview</h1>

      {/* Grid Cards (Statistik Utama) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Card Revenue */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 transition-transform hover:-translate-y-1">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Pendapatan</p>
            <h3 className="text-2xl font-bold text-gray-900">{formatRupiah(data.total_revenue)}</h3>
          </div>
        </div>

        {/* Card Orders */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 transition-transform hover:-translate-y-1">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <ShoppingBag size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Pesanan Selesai</p>
            <h3 className="text-2xl font-bold text-gray-900">{data.total_orders} Pesanan</h3>
          </div>
        </div>

        {/* Card Users */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 transition-transform hover:-translate-y-1">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Pelanggan</p>
            <h3 className="text-2xl font-bold text-gray-900">{data.total_users} User</h3>
          </div>
        </div>

      </div>

      {/* Bagian Grafik Penjualan Bulanan */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-800 mb-6">Statistik Penjualan 6 Bulan Terakhir</h2>
        
        {data.monthly_sales && data.monthly_sales.length > 0 ? (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.monthly_sales}
                margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
              >
                {/* Garis bantu background */}
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                
                {/* Sumbu X (Bulan) */}
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12 }} 
                  dy={10}
                />
                
                {/* Sumbu Y (Total Uang) */}
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  tickFormatter={(value) => `Rp ${value.toLocaleString('id-ID')}`}
                  width={100}
                />
                
                {/* Tooltip saat di-hover */}
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [formatRupiah(value), 'Pendapatan']}
                  labelStyle={{ fontWeight: 'bold', color: '#374151', marginBottom: '4px' }}
                />
                
                {/* Batang Grafiknya */}
                <Bar 
                  dataKey="total" 
                  fill="#18181b" /* Warna Zinc-900 biar senada dengan tema toko */
                  radius={[4, 4, 0, 0]} /* Membuat ujung atas bar melengkung (rounded) */
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-40 flex flex-col justify-center items-center text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
            <DollarSign size={32} className="text-gray-300 mb-2" />
            <p>Belum ada data penjualan yang selesai.</p>
            <p className="text-sm mt-1">Ubah status pesanan menjadi 'paid' atau 'completed' agar muncul di grafik.</p>
          </div>
        )}
      </div>

    </div>
  );
}