// src/pages/AdminOrders.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { OrderResponse } from '../types/order';
import { formatRupiah } from '../utils/format';
import { Badge } from '../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

export default function AdminOrders() {
  const queryClient = useQueryClient();

  // Fetch daftar pesanan
  const { data, isLoading, isError } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const response = await api.get<OrderResponse>('/admin/orders');
      return response.data.data;
    },
  });

  // Fungsi untuk Update Status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await api.put(`/admin/orders/${id}/status`, { status });
    },
    onSuccess: () => {
      // Refresh tabel pesanan secara otomatis setelah sukses update
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
    },
    onError: () => {
      alert('Gagal mengubah status pesanan');
    },
  });

  const handleStatusChange = (orderId: string, newStatus: string) => {
    updateStatusMutation.mutate({ id: orderId, status: newStatus });
  };

  // Helper untuk warna badge status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case 'paid': return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">Dibayar</Badge>;
      case 'shipped': return <Badge variant="secondary" className="bg-purple-100 text-purple-800 hover:bg-purple-100">Dikirim</Badge>;
      case 'completed': return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">Selesai</Badge>;
      case 'cancelled': return <Badge variant="destructive">Dibatalkan</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) return <div className="p-8">Memuat data pesanan...</div>;
  if (isError) return <div className="p-8 text-red-500">Gagal memuat data.</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manajemen Pesanan</h1>

      <div className="bg-white rounded-md border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Total Harga</TableHead>
              <TableHead>Status Saat Ini</TableHead>
              <TableHead>Ubah Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data && data.length > 0 ? (
              data.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium text-blue-600">{order.invoice_number}</TableCell>
                  <TableCell>{new Date(order.created_at).toLocaleDateString('id-ID')}</TableCell>
                  <TableCell>{formatRupiah(order.total_amount)}</TableCell>
                  <TableCell>{getStatusBadge(order.status)}</TableCell>
                  <TableCell>
                    {/* Dropdown Update Status */}
                    <Select 
                      defaultValue={order.status} 
                      onValueChange={(value) => handleStatusChange(order.id, value)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="w-[140px] h-8 text-xs">
                        <SelectValue placeholder="Pilih status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="paid">Dibayar</SelectItem>
                        <SelectItem value="shipped">Dikirim</SelectItem>
                        <SelectItem value="completed">Selesai</SelectItem>
                        <SelectItem value="cancelled">Dibatalkan</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                  Belum ada pesanan yang masuk.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}