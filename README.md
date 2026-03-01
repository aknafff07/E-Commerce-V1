# 📷 LUMIÈRE STUDIO - Fullstack E-Commerce

LUMIÈRE adalah platform e-commerce berdesain *minimalist & editorial*, terinspirasi dari estetika fotografi analog 35mm. Dibangun dengan fokus pada performa tinggi, skalabilitas, dan pengalaman pengguna (UI/UX) yang premium.

Proyek ini merupakan implementasi *Full-stack* modern menggunakan **Golang** untuk RESTful API yang tangguh dan **React.js** untuk antarmuka yang sangat interaktif.

## ✨ Fitur Utama

### 🛍️ Customer Side (Frontend)
- **Katalog Kurasi & Pencarian:** Navigasi produk yang mulus dengan *live-search* dan filter kategori (*Frontend Filtering* tanpa *loading*).
- **Keranjang Belanja Dinamis:** Kalkulasi harga otomatis, *update* kuantitas, dan hapus item secara *real-time* (terintegrasi dengan Zustand & React Query).
- **Checkout Aman:** Proses pemesanan dengan dukungan *database transaction* yang memastikan integritas data.
- **Autentikasi:** Sistem Login & Register menggunakan JWT (*JSON Web Token*) dan *password hashing* (Bcrypt).
- **Desain Responsif:** *Layout* yang beradaptasi sempurna dari layar *mobile* (dengan *Hamburger Menu*) hingga *desktop* menggunakan Tailwind CSS.

### ⚙️ Admin Side (Dashboard)
- **Statistik & Analitik:** Visualisasi pendapatan bulanan interaktif menggunakan **Recharts**.
- **Manajemen Produk (CRUD):** Tambah, Edit, Hapus, dan upload banyak gambar sekaligus (*Multiple Image Upload*).
- **Manajemen Kategori:** Pembuatan kategori dinamis dengan *auto-generated slug*.
- **Manajemen Pesanan:** Pembaruan status pesanan pelanggan (*Pending, Paid, Shipped, Completed*).

---

## 💻 Tech Stack

**Backend:**
- [Golang](https://go.dev/) (Go) - Bahasa pemrograman utama
- [Gin](https://gin-gonic.com/) - Web Framework yang super cepat
- [GORM](https://gorm.io/) - ORM untuk interaksi database
- [PostgreSQL](https://www.postgresql.org/) - Relational Database
- JWT & Bcrypt - Keamanan dan Autentikasi

**Frontend:**
- [React.js](https://react.dev/) (dengan Vite)
- [Tailwind CSS](https://tailwindcss.com/) - Untuk *styling* dan desain UI *editorial*
- [Zustand](https://github.com/pmndrs/zustand) - *Global State Management* ringan
- [TanStack React Query](https://tanstack.com/query/latest) - *Data fetching*, *caching*, dan sinkronisasi
- [Lucide React](https://lucide.dev/) - Ikon minimalis
- [Recharts](https://recharts.org/) - Komponen grafik visual

---

<!-- ## 🚀 Cara Menjalankan Proyek Secara Lokal

### Prasyarat
Pastikan Anda telah menginstal:
- Go (v1.20+)
- Node.js & npm (v18+)
- PostgreSQL

### 1. Setup Database
Buat database baru di PostgreSQL:
```sql
CREATE DATABASE ecommerce_db; -->