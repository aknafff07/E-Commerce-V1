// src/layouts/CustomerLayout.tsx
import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, User, Menu, X, Instagram, Twitter, Facebook, Mail } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

export default function CustomerLayout() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { cartCount } = useCartStore();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleUserClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/orders');
    }
  };

  const handleSearchClick = () => {
    navigate('/catalog');
    setIsMobileMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 flex flex-col scroll-smooth">
      {/* --- HEADER NAVBAR --- */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-zinc-200 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            <div className="flex items-center md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-zinc-600 hover:text-zinc-900 transition-colors p-2 -ml-2"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
              <h1 className="text-2xl font-black tracking-tighter text-zinc-900">
                LUMIÈRE<span className="text-zinc-500">.</span>
              </h1>
            </div>

            <nav className="hidden md:flex space-x-8">
              <Link to="/" className={`text-sm font-medium transition-colors hover:text-zinc-900 ${isActive('/') ? 'text-zinc-900' : 'text-zinc-500'}`}>Beranda</Link>
              <Link to="/catalog" className={`text-sm font-medium transition-colors hover:text-zinc-900 ${isActive('/catalog') ? 'text-zinc-900' : 'text-zinc-500'}`}>Koleksi</Link>
              <a href="#about" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Tentang Kami</a>
            </nav>

            <div className="flex items-center space-x-4 sm:space-x-5">
              <button onClick={handleSearchClick} className="text-zinc-600 hover:text-zinc-900 transition-colors">
                <Search size={20} strokeWidth={1.5} />
              </button>
              
              <button onClick={handleUserClick} className="text-zinc-600 hover:text-zinc-900 transition-colors">
                <User size={20} strokeWidth={1.5} />
              </button>

              <button onClick={() => navigate('/cart')} className="text-zinc-600 hover:text-zinc-900 transition-colors relative">
                <ShoppingBag size={20} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-zinc-900 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {isAuthenticated && (
                <button onClick={() => { logout(); navigate('/'); }} className="text-xs font-medium text-red-600 hover:text-red-700 hidden sm:block">
                  Keluar
                </button>
              )}
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-zinc-100 bg-white">
            <div className="px-4 pt-2 pb-6 space-y-1 shadow-lg">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={`block px-3 py-3 rounded-md text-base font-medium ${isActive('/') ? 'bg-zinc-50 text-zinc-900' : 'text-zinc-600'}`}>Beranda</Link>
              <Link to="/catalog" onClick={() => setIsMobileMenuOpen(false)} className={`block px-3 py-3 rounded-md text-base font-medium ${isActive('/catalog') ? 'bg-zinc-50 text-zinc-900' : 'text-zinc-600'}`}>Koleksi & Kategori</Link>
              <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-zinc-600">Tentang Kami</a>
              {isAuthenticated && (
                <button onClick={() => { logout(); setIsMobileMenuOpen(false); navigate('/'); }} className="block w-full text-left px-3 py-3 rounded-md text-base font-medium text-red-600 mt-4 border-t border-zinc-100">
                  Keluar dari Akun
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* --- FAT FOOTER --- */}
      <footer id="about" className="bg-white border-t border-zinc-200 pt-16 pb-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
            
            {/* Kolom 1: Brand Info */}
            <div className="md:col-span-1">
              <h2 className="text-2xl font-black tracking-tighter text-zinc-900 mb-4">
                LUMIÈRE<span className="text-zinc-500">.</span>
              </h2>
              <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                Mendefinisikan ulang gaya klasik dengan sentuhan modern. Kami mengurasi produk berkualitas tinggi yang dirancang untuk bertahan melewati ujian waktu dan tren.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Instagram size={20} /></a>
                <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Twitter size={20} /></a>
                <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Facebook size={20} /></a>
              </div>
            </div>

            {/* Kolom 2: Tautan Cepat */}
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-4">Toko Kami</h3>
              <ul className="space-y-3 text-sm text-zinc-500">
                <li><Link to="/catalog" className="hover:text-zinc-900 transition-colors">Semua Koleksi</Link></li>
                <li><Link to="/catalog" className="hover:text-zinc-900 transition-colors">Produk Terbaru</Link></li>
                <li><Link to="/catalog" className="hover:text-zinc-900 transition-colors">Kategori Populer</Link></li>
                <li><Link to="/cart" className="hover:text-zinc-900 transition-colors">Keranjang Belanja</Link></li>
              </ul>
            </div>

            {/* Kolom 3: Bantuan */}
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-4">Bantuan</h3>
              <ul className="space-y-3 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Status Pesanan</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Pengiriman & Retur</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Pertanyaan Umum (FAQ)</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Syarat & Ketentuan</a></li>
              </ul>
            </div>

            {/* Kolom 4: Kontak / Newsletter */}
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-4">Tetap Terhubung</h3>
              <p className="text-sm text-zinc-500 mb-4">
                Dapatkan info rilisan terbaru dan penawaran eksklusif langsung di kotak masuk Anda.
              </p>
              <form className="flex" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Alamat email Anda" 
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900 transition-colors"
                />
                <button type="submit" className="bg-zinc-900 text-white px-4 py-2 hover:bg-zinc-800 transition-colors">
                  <Mail size={18} />
                </button>
              </form>
            </div>

          </div>

          {/* Copyright Area */}
          <div className="pt-8 border-t border-zinc-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-zinc-400 tracking-wide">
              © 2026 LUMIÈRE STUDIO. HAK CIPTA DILINDUNGI.
            </p>
            <div className="flex space-x-4 text-xs text-zinc-400">
              <a href="#" className="hover:text-zinc-900">Kebijakan Privasi</a>
              <a href="#" className="hover:text-zinc-900">Ketentuan Layanan</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}