// src/pages/AdminProducts.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { ProductResponse } from '../types/product';
import { formatRupiah } from '../utils/format';
import { Button } from '../components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '../components/ui/table';

export default function AdminProducts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await api.get<ProductResponse>('/products');
      return response.data.data;
    },
  });

  // Mutasi untuk Hapus Produk
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/products/${id}`);
    },
    onSuccess: () => {
      // Refresh tabel otomatis
      queryClient.invalidateQueries({ queryKey: ['products'] });
      alert('Produk berhasil dihapus!');
    },
    onError: () => {
      alert('Gagal menghapus produk. Mungkin produk ini sedang ada di keranjang/pesanan seseorang.');
    }
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus produk "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="p-8">Memuat data produk...</div>;
  if (isError) return <div className="p-8 text-red-500">Gagal memuat data.</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk</h1>
        <Button onClick={() => navigate('/admin/products/new')} className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
          <Plus size={16} /> Tambah Produk
        </Button>
      </div>

      <div className="bg-white rounded-md border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Gambar</TableHead>
              <TableHead>Nama Produk</TableHead>
              <TableHead>Harga</TableHead>
              <TableHead>Stok</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data && data.length > 0 ? (
              data.map((product) => (
                <TableRow key={product.id}>
                  {/* ... (Kolom Gambar, Nama, Harga, Stok biarkan sama persis seperti sebelumnya) ... */}
                  <TableCell>
                    {product.images && product.images.length > 0 ? (
                      <img src={`http://localhost:8080${product.images[0].image_url}`} alt={product.name} className="w-12 h-12 object-cover rounded-md border" />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-md flex items-center justify-center text-xs">No Img</div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{formatRupiah(product.price)}</TableCell>
                  <TableCell>{product.stock} pcs</TableCell>
                  
                  {/* KOLOM AKSI YANG DIUPDATE */}
                  <TableCell className="text-right space-x-2">
                    {/* Tombol Edit diarahkan ke halaman Edit dengan membawa ID/Slug */}
                    <Button 
                      variant="outline" size="icon" 
                      onClick={() => navigate(`/admin/products/edit/${product.slug}`)}
                      className="h-8 w-8 text-blue-600"
                    >
                      <Edit size={16} />
                    </Button>
                    
                    {/* Tombol Hapus memanggil fungsi handleDelete */}
                    <Button 
                      variant="outline" size="icon" 
                      onClick={() => handleDelete(product.id, product.name)}
                      disabled={deleteMutation.isPending}
                      className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={5} className="text-center h-24">Belum ada produk.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}