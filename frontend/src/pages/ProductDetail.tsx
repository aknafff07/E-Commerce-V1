// src/pages/ProductDetail.tsx
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import type { Product } from '../types/product';
import { formatRupiah } from '../utils/format';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Button } from '../components/ui/button';
import { Badge } from "@/components/ui/badge"

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { incrementCart } = useCartStore();
  
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Fetch 1 Produk berdasarkan Slug
  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await api.get<{data: Product}>(`/products/${slug}`);
      return response.data.data;
    },
  });

  // Mutasi untuk Add to Cart
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await api.post('/cart', { product_id: product?.id, quantity });
    },
    onSuccess: () => {
      incrementCart(quantity);
      alert('Produk berhasil ditambahkan ke keranjang!');
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || 'Gagal menambahkan ke keranjang.');
    }
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      alert('Silakan login terlebih dahulu untuk berbelanja.');
      navigate('/login');
      return;
    }
    addToCartMutation.mutate();
  };

  if (isLoading) return <div className="min-h-screen flex justify-center items-center text-zinc-500">Memuat detail ruang pamer...</div>;
  if (isError || !product) return <div className="min-h-screen flex justify-center items-center text-red-500">Produk tidak ditemukan.</div>;

  return (
    <div className="bg-white min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Tombol Kembali */}
        <button onClick={() => navigate(-1)} className="flex items-center text-zinc-500 hover:text-zinc-900 transition-colors mb-8 text-sm font-medium uppercase tracking-wider">
          <ArrowLeft size={16} className="mr-2" /> Kembali ke Katalog
        </button>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-16 xl:gap-x-24">
          
          {/* Sisi Kiri: Galeri Gambar (Estetika Editorial/Cinematic) */}
          <div className="flex flex-col-reverse lg:flex-row gap-4">
            {/* Thumbnail Samping */}
            <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto lg:w-24 pb-2 lg:pb-0 hide-scrollbar">
              {product.images?.map((img, idx) => (
                <button 
                  key={img.id} 
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative flex-shrink-0 w-20 h-24 lg:w-full lg:h-32 bg-zinc-100 overflow-hidden ${activeImageIndex === idx ? 'ring-1 ring-zinc-900 opacity-100' : 'opacity-60 hover:opacity-100'} transition-all`}
                >
                  <img src={`http://localhost:8080${img.image_url}`} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover grayscale-[20%] contrast-125" />
                </button>
              ))}
            </div>
            
            {/* Gambar Utama */}
            <div className="flex-1 aspect-[4/5] bg-zinc-100 overflow-hidden relative group">
              {product.images && product.images.length > 0 ? (
                <img 
                  src={`http://localhost:8080${product.images[activeImageIndex].image_url}`} 
                  alt={product.name} 
                  className="w-full h-full object-cover object-center contrast-[1.10] saturate-[0.90] transition-transform duration-700" 
                />
              ) : (
                <div className="w-full h-full flex justify-center items-center text-zinc-400">No Image Available</div>
              )}
            </div>
          </div>

          {/* Sisi Kanan: Detail Produk & Transaksi */}
          <div className="mt-10 px-4 sm:px-0 lg:mt-0 lg:py-10 flex flex-col justify-center">
            <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tighter uppercase leading-none">
              {product.name}
            </h1>
            
            <div className="mt-6 flex items-end gap-4">
              <p className="text-2xl font-medium text-zinc-900">{formatRupiah(product.price)}</p>
              <Badge variant="outline" className={`mb-1 ${product.stock > 0 ? 'text-zinc-600 border-zinc-300' : 'text-red-600 border-red-200 bg-red-50'}`}>
                {product.stock > 0 ? `Sisa ${product.stock} pcs` : 'Habis Terjual'}
              </Badge>
            </div>

            <div className="mt-8 border-t border-zinc-200 pt-8">
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-4">Detail Produk</h3>
              <div className="prose prose-sm text-zinc-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            </div>

            <div className="mt-10 flex items-center gap-4">
              {/* Kontrol Kuantitas */}
              <div className="flex items-center border border-zinc-300 h-12">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-4 text-zinc-500 hover:text-zinc-900 transition-colors h-full"
                >-</button>
                <span className="w-12 text-center font-medium text-zinc-900">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="px-4 text-zinc-500 hover:text-zinc-900 transition-colors h-full"
                >+</button>
              </div>

              {/* Tombol Add to Cart */}
              <Button 
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addToCartMutation.isPending}
                className="flex-1 h-12 bg-zinc-900 hover:bg-zinc-800 text-white font-bold uppercase tracking-wider text-sm rounded-none"
              >
                {addToCartMutation.isPending ? 'Memproses...' : (
                  <><ShoppingBag size={18} className="mr-2" /> Tambah ke Keranjang</>
                )}
              </Button>
            </div>

            {/* Info Tambahan */}
            <div className="mt-10 flex flex-col gap-2 text-xs text-zinc-400 font-medium uppercase tracking-widest">
              <p>✓ Pengiriman ke seluruh Indonesia</p>
              <p>✓ Garansi retur 7 hari</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}