// src/pages/Home.tsx
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShoppingCart, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { ProductResponse } from '../types/product';
import { formatRupiah } from '../utils/format';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Button } from '../components/ui/button';

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { incrementCart } = useCartStore();

  // Fetch semua produk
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

  // AMBIL MAKSIMAL 8 PRODUK SAJA UNTUK HALAMAN DEPAN
  const featuredProducts = products ? products.slice(0, 8) : [];

  if (isLoading) return <div className="flex justify-center items-center min-h-screen text-zinc-500">Menyiapkan ruang pamer...</div>;
  if (isError) return <div className="text-center text-red-500 py-20">Gagal memuat data koleksi.</div>;

  return (
    <div className="bg-white">

      {/* 1. HERO SECTION (Split Layout - Clean Product Showcase) */}
      <section className="relative min-h-[75vh] sm:min-h-[85vh] bg-white border-b border-zinc-100 flex items-center overflow-hidden">
        
        {/* Grid Container (1 kolom di Mobile, 2 kolom di md ke atas) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8 items-center">
          
          {/* KOLOM KIRI: Teks & Call to Action */}
          {/* order-2 di mobile agar teks di bawah, md:order-1 agar teks di kiri saat desktop */}
          <div className="text-center md:text-left order-2 md:order-1">
            <p className="text-xs sm:text-sm font-bold tracking-[0.4em] text-zinc-500 uppercase mb-6 drop-shadow-sm">
              Lumière Studio
            </p>
            {/* Teks Putih diganti menjadi Hitam (Zinc-900) agar terlihat di background putih */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-zinc-900 tracking-tighter uppercase leading-[0.9] mb-8 drop-shadow-sm">
              Mendefinisikan <br className="hidden sm:inline"/> Ulang Klasik.
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-zinc-600 max-w-xl mx-auto md:mx-0 mb-10 leading-relaxed font-medium">
              Kurasi perlengkapan dan gaya hidup dengan estetika tajam, terinspirasi dari keabadian fotografi analog.
            </p>
            
            {/* Tombol diganti warnanya menjadi Hitam dengan teks Putih (di-invert) agar menonjol */}
            <Button 
              onClick={() => navigate('/catalog')}
              className="bg-zinc-900 text-white hover:bg-zinc-800 px-8 py-6 md:px-10 md:py-7 rounded-none font-bold uppercase tracking-widest text-sm flex items-center gap-2 mx-auto md:mx-0 shadow-sm transition-transform hover:scale-105"
            >
              Jelajahi Koleksi <ArrowRight size={18} />
            </Button>
          </div>

          {/* KOLOM KANAN: Gambar Produk Custom PNG */}
          {/* order-1 di mobile agar gambar di atas, md:order-2 agar gambar di kanan saat desktop */}
          <div className="flex justify-center items-center order-1 md:order-2 relative">
            
            {/* Opsional: Efek Bayangan/Cahaya di belakang produk agar tidak terlalu datar */}
            <div className="absolute inset-0 bg-radial-gradient from-zinc-100 to-transparent opacity-60 rounded-full blur-3xl transform scale-75"></div>
            
            {/* --- INI BAGIAN YANG DIUBAH --- */}
            {/* Path file lokal kamu (Pastikan filenya sudah ada di public/images/) */}
            {/* Hapus URL Unsplash lama */}
            <img 
              src="/public/images/ecommerce.png" 
              alt="Lumière Collection Showcase" 
              className="relative z-10 w-full max-w-[500px] sm:max-w-[480px] md:max-w-[550px] aspect-square object-contain drop-shadow-2xl" /* object-contain agar gambar PNG tidak terpotong */
            />
            {/* ------------------------------ */}
          </div>

        </div>
      </section>

      {/* 2. FEATURED PRODUCTS SECTION (Maksimal 8 Produk) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-zinc-900 uppercase">Koleksi Terbaru</h2>
            <p className="text-zinc-500 mt-2">Kurasi pilihan terbaik minggu ini.</p>
          </div>
          <button 
            onClick={() => navigate('/catalog')}
            className="hidden sm:flex items-center text-sm font-bold uppercase tracking-wider text-zinc-900 hover:text-zinc-500 transition-colors"
          >
            Lihat Semua <ArrowRight size={16} className="ml-2" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {featuredProducts.length > 0 ? (
            featuredProducts.map((product) => (
              <div key={product.id} className="group flex flex-col cursor-pointer">
                {/* 1. Kontainer Gambar (Image Frame) */}
              <div 
                onClick={() => navigate(`/product/${product.slug}`)}
                className="aspect-[4/5] w-full overflow-hidden bg-zinc-100 relative"
              >
                {/* Gambar Utama */}
                {product.images && product.images.length > 0 ? (
                  <img 
                    src={`http://localhost:8080${product.images[0].image_url}`} 
                    alt={product.name} 
                    className="h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 group-hover:brightness-90" 
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-300">
                    <ImageIcon size={48} strokeWidth={1} />
                  </div>
                )}

                {/* Badge Sold Out (Muncul di Kiri Atas jika stok 0) */}
                {product.stock === 0 && (
                  <div className="absolute top-4 left-4 bg-white px-3 py-1.5 shadow-sm">
                    <p className="text-[10px] font-black text-zinc-900 uppercase tracking-[0.2em]">
                      Sold Out
                    </p>
                  </div>
                )}
                
                {/* Tombol Quick Add (Muncul dari bawah saat di-hover) */}
                <div className="absolute inset-x-0 bottom-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0">
                  <button 
                    onClick={(e) => handleAddToCart(e, product.id)}
                    disabled={addToCartMutation.isPending || product.stock === 0}
                    className="w-full bg-white/80 backdrop-blur-md text-zinc-900 py-4 px-4 flex justify-center items-center gap-2 font-bold uppercase tracking-widest text-xs border-t border-white/40 hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart size={14} />
                    {product.stock === 0 ? 'Stok Habis' : (addToCartMutation.isPending ? 'Memproses...' : 'Tambah ke Keranjang')}
                  </button>
                </div>
              </div>

              {/* 2. Kontainer Informasi (Text Info) - Layout Kiri & Kanan */}
              <div className="mt-4 flex justify-between items-start gap-4 px-1">
                {/* Kiri: Nama & Kategori/Deskripsi */}
                <div className="flex-1">
                  <h3 
                    onClick={() => navigate(`/product/${product.slug}`)}
                    className="text-sm font-bold text-zinc-900 uppercase tracking-widest hover:text-zinc-500 transition-colors line-clamp-1"
                  >
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 line-clamp-1 font-medium">
                    {product.description}
                  </p>
                </div>
                
                {/* Kanan: Harga */}
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-zinc-900">
                    {formatRupiah(product.price)}
                  </p>
                </div>
              </div>
                </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-zinc-500 border border-dashed border-zinc-300">Belum ada koleksi.</div>
          )}
        </div>
        
        {/* Tombol Lihat Semua untuk Mobile */}
        <div className="mt-12 text-center sm:hidden">
           <Button onClick={() => navigate('/catalog')} variant="outline" className="w-full rounded-none font-bold uppercase tracking-widest border-zinc-900 text-zinc-900">
             Lihat Semua Koleksi
           </Button>
        </div>
      </section>

      {/* 3. ABOUT US SECTION (Layout Majalah/Editorial) */}
      <section className="bg-zinc-50 py-24 border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            
            {/* Teks */}
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl font-black tracking-tight text-zinc-900 uppercase mb-6">Cerita Kami</h2>
              <div className="space-y-6 text-zinc-600 leading-relaxed">
                <p>
                  Lahir dari kecintaan pada detail dan estetika visual, LUMIÈRE didirikan pada tahun 2026 sebagai ruang di mana desain fungsional bertemu dengan nilai seni. Kami percaya bahwa setiap produk yang Anda kenakan dan gunakan harus memiliki karakter.
                </p>
                <p>
                  Terinspirasi dari kontras tajam dan *grain* otentik dari kamera film 35mm, kami mengurasi barang-barang yang tidak lekang oleh waktu. Setiap jahitan, setiap potongan, dan setiap material dipilih untuk menemani perjalanan Anda mengukir memori.
                </p>
              </div>
              <Button className="mt-8 bg-transparent text-zinc-900 border-b-2 border-zinc-900 hover:bg-transparent hover:text-zinc-500 hover:border-zinc-500 rounded-none px-0 py-2 h-auto uppercase font-bold tracking-widest text-xs transition-colors">
                Baca Selengkapnya
              </Button>
            </div>

            {/* Gambar (Placeholder bergaya analog) */}
            <div className="relative aspect-[4/3] w-full bg-zinc-200 overflow-hidden">
               {/* Jika punya foto tim atau studio yang bagus, masukkan di src ini. */}
               <img 
                 src="/public/images/bg.png" 
                 alt="Lumiere Studio Vibe" 
                 className="w-full h-full object-cover grayscale-[30%] contrast-125"
               />
               <div className="absolute inset-0 ring-1 ring-inset ring-black/10"></div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}