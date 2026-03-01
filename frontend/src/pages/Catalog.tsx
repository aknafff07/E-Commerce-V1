// src/pages/Catalog.tsx
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShoppingCart, Image as ImageIcon, Search, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { ProductResponse } from '../types/product';
import type { CategoryResponse } from '../types/category';
import { formatRupiah } from '../utils/format';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Button } from '../components/ui/button';

export default function Catalog() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { incrementCart } = useCartStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  // Fetch Kategori
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get<CategoryResponse>('/categories');
      return response.data.data;
    },
  });

  // Fetch Produk
  const { data: products, isLoading, isError } = useQuery({
    queryKey: ['publicProducts'],
    queryFn: async () => {
      const response = await api.get<ProductResponse>('/products');
      return response.data.data;
    },
  });

  // Mutasi Add to Cart
  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      await api.post('/cart', { product_id: productId, quantity: 1 });
    },
    onSuccess: () => {
      incrementCart(1);
      alert('Produk berhasil ditambahkan ke keranjang!'); 
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || 'Gagal menambahkan ke keranjang.');
    }
  });

  const handleAddToCart = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      alert('Silakan login terlebih dahulu untuk berbelanja.');
      navigate('/login');
      return;
    }
    addToCartMutation.mutate(productId);
  };

  // Logika Filter Frontend
  const filteredProducts = products?.filter((product) => {
    const matchSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory ? product.category_id === selectedCategory : true;
    return matchSearch && matchCategory;
  });

  if (isLoading) return <div className="flex justify-center items-center min-h-[70vh] text-zinc-500">Menyusun katalog...</div>;
  if (isError) return <div className="text-center text-red-500 py-20">Gagal memuat data katalog.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      
      {/* Header Katalog */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black tracking-tight text-zinc-900 uppercase mb-4">
          Semua Koleksi
        </h1>
        <p className="text-zinc-500 max-w-2xl mx-auto">
          Temukan perlengkapan yang sesuai dengan karakter Anda. Gunakan fitur pencarian atau filter kategori untuk pengalaman yang lebih spesifik.
        </p>
      </div>

      {/* --- AREA PENCARIAN & FILTER --- */}
      <div className="mb-12 space-y-6">
        <div className="relative max-w-md mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-zinc-400" />
          </div>
          <input
            type="text"
            placeholder="Cari nama produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-none text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition-all shadow-sm"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2 items-center">
          <Filter size={16} className="text-zinc-400 mr-2 hidden sm:block" />
          
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-none border transition-colors ${
              selectedCategory === null 
                ? 'bg-zinc-900 border-zinc-900 text-white' 
                : 'bg-transparent border-zinc-200 text-zinc-500 hover:border-zinc-900 hover:text-zinc-900'
            }`}
          >
            Semua
          </button>
          
          {categories?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-none border transition-colors ${
                selectedCategory === cat.id 
                  ? 'bg-zinc-900 border-zinc-900 text-white' 
                  : 'bg-transparent border-zinc-200 text-zinc-500 hover:border-zinc-900 hover:text-zinc-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Produk */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
        {filteredProducts && filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div key={product.id} className="group relative flex flex-col">
              <div 
                onClick={() => navigate(`/product/${product.slug}`)}
                className="aspect-[4/5] w-full overflow-hidden bg-zinc-200 mb-4 relative cursor-pointer"
              >
                {product.images && product.images.length > 0 ? (
                  <img src={`http://localhost:8080${product.images[0].image_url}`} alt={product.name} className="h-full w-full object-cover object-center transition-all duration-700 group-hover:scale-105 group-hover:contrast-[1.15] group-hover:saturate-[0.85]" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-400"><ImageIcon size={48} strokeWidth={1} /></div>
                )}
                
                <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                  <Button onClick={(e) => handleAddToCart(e, product.id)} disabled={addToCartMutation.isPending || product.stock === 0} className="w-full bg-white/90 text-zinc-900 hover:bg-zinc-900 hover:text-white backdrop-blur-sm border border-transparent font-medium rounded-none">
                    <ShoppingCart size={16} className="mr-2" />
                    {product.stock === 0 ? 'Habis' : (addToCartMutation.isPending ? 'Memproses...' : 'Tambah')}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col flex-1">
                <h3 onClick={() => navigate(`/product/${product.slug}`)} className="text-sm font-bold text-zinc-900 uppercase tracking-wide cursor-pointer hover:underline">
                  {product.name}
                </h3>
                <div className="mt-auto pt-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-zinc-600">{formatRupiah(product.price)}</p>
                  {product.stock === 0 && <span className="text-[10px] font-bold text-red-500 uppercase bg-red-50 px-2 py-1">Habis</span>}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-24 px-4 border border-dashed border-zinc-200">
            <Search size={32} className="mx-auto text-zinc-300 mb-4" />
            <h3 className="text-lg font-bold text-zinc-900">Produk Tidak Ditemukan</h3>
            <Button onClick={() => { setSearchQuery(''); setSelectedCategory(null); }} variant="outline" className="mt-6 rounded-none border-zinc-900 text-zinc-900">
              Reset Filter
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}