// src/pages/AdminCategories.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Tags } from 'lucide-react';
import api from '../services/api';
import type { CategoryResponse } from '../types/category';
import { Button } from '../components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '../components/ui/table';

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [newCategoryName, setNewCategoryName] = useState('');

  // Fetch Kategori
  const { data: categories, isLoading, isError } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: async () => {
      const response = await api.get<CategoryResponse>('/categories');
      return response.data.data;
    },
  });

  // Mutasi Tambah Kategori
  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      await api.post('/admin/categories', { name });
    },
    onSuccess: () => {
      setNewCategoryName(''); // Kosongkan input
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] }); // Refresh tabel
      queryClient.invalidateQueries({ queryKey: ['categories'] }); // Refresh dropdown di form produk
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || 'Gagal menambahkan kategori');
    }
  });

  // Mutasi Hapus Kategori
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      alert('Kategori berhasil dihapus!');
    },
    onError: () => {
      alert('Gagal menghapus. Kategori ini mungkin sedang digunakan oleh suatu produk.');
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    createMutation.mutate(newCategoryName);
  };

  const handleDelete = (id: number, name: string) => {
    if (window.confirm(`Yakin ingin menghapus kategori "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
          <Tags size={24} />
        </div>
        <h1 className="text-2xl font-bold text-gray-800">Manajemen Kategori</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Kolom Kiri: Form Tambah Kategori */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-xl border shadow-sm sticky top-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Tambah Kategori</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Misal: Sepatu Pria"
                />
              </div>
              <Button 
                type="submit" 
                disabled={createMutation.isPending || !newCategoryName.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2"
              >
                {createMutation.isPending ? 'Menyimpan...' : <><Plus size={16} /> Simpan Kategori</>}
              </Button>
            </form>
          </div>
        </div>

        {/* Kolom Kanan: Tabel Kategori */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="p-8 text-center text-gray-500">Memuat data...</div>
            ) : isError ? (
              <div className="p-8 text-center text-red-500">Gagal memuat kategori.</div>
            ) : (
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="w-16 text-center">ID</TableHead>
                    <TableHead>Nama Kategori</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories && categories.length > 0 ? (
                    categories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell className="text-center text-gray-500">{cat.id}</TableCell>
                        <TableCell className="font-bold text-gray-900">{cat.name}</TableCell>
                        <TableCell className="text-gray-500 font-mono text-xs">{cat.slug}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => handleDelete(cat.id, cat.name)}
                            disabled={deleteMutation.isPending}
                            className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-gray-500">
                        Belum ada kategori yang dibuat.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}