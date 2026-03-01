// src/pages/Register.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Kirim data ke backend. Role otomatis di-set sebagai 'customer'
      await api.post('/register', {
        name,
        email,
        password,
        role: 'customer'
      });

      // Jika sukses, arahkan ke halaman login
      alert('Pendaftaran berhasil! Silakan login dengan akun baru Anda.');
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan saat mendaftar. Email mungkin sudah digunakan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-zinc-200">
        
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tighter text-zinc-900 mb-2">
            LUMIÈRE<span className="text-zinc-500">.</span>
          </h1>
          <p className="text-sm text-zinc-500">Buat akun pelanggan baru</p>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md mb-6 text-sm text-center border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-md focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all outline-none"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-md focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all outline-none"
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-md focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all outline-none"
              placeholder="Minimal 6 karakter"
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-zinc-900 text-white font-bold tracking-wide py-3 rounded-md hover:bg-zinc-800 disabled:bg-zinc-400 transition-colors mt-2"
          >
            {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-zinc-500">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-bold text-zinc-900 hover:underline">
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}