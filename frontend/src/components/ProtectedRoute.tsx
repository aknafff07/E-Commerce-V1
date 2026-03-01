// src/components/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();

  // 1. Jika belum login, lempar ke halaman login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Jika route ini butuh role khusus (misal: 'admin') dan role user tidak cocok
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Lempar ke halaman depan (beranda toko)
    return <Navigate to="/" replace />;
  }

  // 3. Jika aman, render komponen anak (halaman yang dituju)
  return <Outlet />;
}