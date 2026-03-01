// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; // Import ini
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/AdminDashboard'; // Nanti kita buat file ini
import AdminProducts from './pages/AdminProducts';
import AdminProductForm from './pages/AdminProductForm';
import AdminOrders from './pages/AdminOrders';
import CustomerLayout from './layouts/CustomerLayout';
import Home from './pages/Home';
import Cart from './pages/Cart';
import ProductDetail from './pages/ProductDetail';
import Register from './pages/Register';
import AdminProductEdit from './pages/AdminProductEdit';
import AdminCategories from './pages/AdminCategories';
import Catalog from './pages/Catalog';

import OrderHistory from './pages/OrderHistory';

// Buat instance QueryClient
const queryClient = new QueryClient();

// Placeholder untuk route yang belum dibuat

function App() {
  return (
    // Bungkus seluruh aplikasi dengan QueryClientProvider
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Rute Login Tetap Berdiri Sendiri */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* PUBLIC ROUTES DENGAN CUSTOMER LAYOUT */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<Home />} />
            {/* Nanti halaman Detail Produk dan Keranjang akan ditambahkan di sini */}
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/products" element={<AdminProducts />} />
              
              {/* Tambahkan baris ini */}
              <Route path="/admin/products/new" element={<AdminProductForm />} /> 
              <Route path="/admin/products/edit/:slug" element={<AdminProductEdit />} />

              <Route path="/admin/categories" element={<AdminCategories />} />
              
              <Route path="/admin/orders" element={<AdminOrders />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;