// src/pages/AdminProductEdit.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../services/api';
import type { CategoryResponse } from '../types/category';
import type { Product } from '../types/product';
import { Button } from '../components/ui/button';

export default function AdminProductEdit() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // State Form
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<FileList | null>(null);

  // Ambil data kategori
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get<CategoryResponse>('/categories');
      return response.data.data;
    },
  });

  // Ambil data produk lama
  useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await api.get<{data: Product}>(`/products/${slug}`);
      const p = response.data.data;
      
      // Isi form dengan data lama
      setProductId(p.id);
      setName(p.name);
      setCategoryId(p.category_id.toString());
      setPrice(p.price.toString());
      setStock(p.stock.toString());
      setDescription(p.description);
      
      return p;
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category_id', categoryId);
      formData.append('price', price);
      formData.append('stock', stock);
      formData.append('description', description);

      // Jika ada gambar baru, masukkan ke form
      if (images && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          formData.append('images', images[i]);
        }
      }

      // Hit API PUT /admin/products/:id
      await api.put(`/admin/products/${productId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate('/admin/products');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal memperbarui produk');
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
        <h1 className="text-2xl font-bold text-gray-800">Edit Produk</h1>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
            <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 border rounded-md">
              <option value="">-- Pilih Kategori --</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
            <input type="number" required min="0" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
          <input type="number" required min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Produk</label>
          <textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border rounded-md" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ganti Gambar (Opsional)</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} className="w-full px-3 py-2 border rounded-md text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700" />
          <p className="text-xs text-gray-500 mt-1">Kosongkan jika tidak ingin mengubah gambar lama.</p>
        </div>

        <div className="pt-4 border-t">
          <Button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700">
            {isLoading ? 'Menyimpan...' : <><Save size={16} className="mr-2" /> Perbarui Produk</>}
          </Button>
        </div>
      </form>
    </div>
  );
}