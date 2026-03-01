// src/pages/AdminProductForm.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../services/api';
import type { CategoryResponse } from '../types/category';
import { Button } from '../components/ui/button';
// import { useNavigate } from 'react-router-dom';

export default function AdminProductForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // State untuk form
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<FileList | null>(null);

  // Ambil data kategori untuk dropdown
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get<CategoryResponse>('/categories');
      return response.data.data;
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // 1. Siapkan FormData (BUKAN JSON biasa)
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category_id', categoryId);
      formData.append('price', price);
      formData.append('stock', stock);
      formData.append('description', description);

      // 2. Masukkan file gambar satu per satu (karena bisa upload banyak/multiple)
      if (images) {
        for (let i = 0; i < images.length; i++) {
          formData.append('images', images[i]);
        }
      } else {
        throw new Error('Pilih minimal 1 gambar produk');
      }

      // 3. Kirim ke backend dengan header multipart
      await api.post('/admin/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // 4. Jika sukses, kembali ke halaman tabel produk
      navigate('/admin/products');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Gagal menyimpan produk');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" onClick={() => navigate('/admin/products')}>
          <ArrowLeft size={16} />
        </Button>
        <h1 className="text-2xl font-bold text-gray-800">Tambah Produk Baru</h1>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Misal: Sepatu Futsal"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Pilih Kategori --</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
            <input
              type="number"
              required
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
          <input
            type="number"
            required
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Misal: 250000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Produk</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Jelaskan detail produkmu di sini..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Produk</label>
          <input
            type="file"
            required
            multiple
            accept="image/*"
            onChange={(e) => setImages(e.target.files)}
            className="w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-gray-500 mt-1">Bisa pilih lebih dari satu gambar sekaligus (Tahan tombol Ctrl/Cmd saat memilih file).</p>
        </div>

        <div className="pt-4 border-t">
          <Button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2">
            {isLoading ? 'Menyimpan...' : <><Save size={16} /> Simpan Produk</>}
          </Button>
        </div>
      </form>
    </div>
  );
}