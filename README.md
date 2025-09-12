# Fullstack Authentication Example with Next.js and NextAuth.js

This is the starter project for the fullstack tutorial with Next.js and Prisma. You can find the final version of this project in the [`final`](https://github.com/prisma/blogr-nextjs-prisma/tree/final) branch of this repo.

## 🔧 Improvements Made

### Authentication System
- Fixed role detection to properly identify user roles (ADMIN, ORGANIZER, PLAYER)
- Updated session management to include user role information
- Created utility functions for managing user roles in the database

### Dashboard Layout
- Improved responsive design for all screen sizes
- Fixed duplicate collapse button issue
- Enhanced sidebar with smooth animations and transitions
- Added user role display in the header

### Admin Features
- Created role management page for admins to update user roles
- Implemented API endpoints for managing users and roles
- Added proper authorization checks for admin-only pages

### UI/UX Enhancements
- Consistent dark theme throughout the application
- Better visual hierarchy and spacing
- Improved mobile responsiveness
- Added loading states and error handling

## 🔹 Struktur Role & Menu

### 1. User (Player / Peserta)

UI: ada Sidebar + Header (ini namanya biasanya "Dashboard Layout")
Menu:

- View Tournaments → daftar turnamen yang tersedia.
- History → turnamen yang pernah diikuti.
- Apply Organizer → kirim permintaan jadi organizer.

### 2. Organizer (Penyelenggara)

UI: sama, pakai Dashboard Layout (Sidebar + Header).
Menu:

- View Tournaments
- History
- Create Tournament → bikin turnamen baru.

Karena dia sudah jadi organizer, menu Apply Organizer otomatis hilang.

### 3. Admin

UI: juga Dashboard Layout.
Menu:

- View Tournaments
- History
- Create Tournament
- Manage Users → CRUD User & Organizer.
- Manage Tournaments → CRUD semua turnamen (punya semua organizer).

## 🚀 Deployment ke Vercel

Aplikasi ini siap untuk dideploy ke Vercel karena:

1. Menggunakan Next.js yang dikembangkan oleh Vercel
2. Sudah dikonfigurasi dengan benar untuk deployment
3. Menggunakan environment variables yang dapat dikonfigurasi di Vercel

### Prasyarat Deployment

- Akun Vercel (gratis tersedia)
- Database PostgreSQL (bisa menggunakan Neon, Supabase, atau layanan lain)
- Environment variables yang diperlukan (lihat DEPLOYMENT_GUIDE.md untuk detail lengkap)

### Langkah-langkah Deployment

1. **Persiapkan Environment Variables**:
   - GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET untuk autentikasi Google
   - NEXTAUTH_SECRET untuk enkripsi sesi
   - POSTGRES_PRISMA_URL dan POSTGRES_URL_NON_POOLING untuk koneksi database
   - NEXT_PUBLIC_BASE_URL untuk URL aplikasi

2. **Setup Database**:
   - Buat database PostgreSQL (rekomendasi: Neon atau Supabase)
   - Jalankan migrasi database dengan `npx prisma migrate deploy`

3. **Deploy ke Vercel**:
   - Hubungkan repository dengan Vercel
   - Konfigurasikan environment variables di Vercel dashboard
   - Deploy aplikasi

Untuk panduan lengkap, lihat file `DEPLOYMENT_GUIDE.md` yang tersedia di repository ini.

### Environment Variables yang Diperlukan

Pastikan environment variables berikut dikonfigurasi di Vercel:

```
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXTAUTH_SECRET=your_random_nextauth_secret_here
NEXTAUTH_URL=https://your-vercel-domain.vercel.app
POSTGRES_PRISMA_URL=your_postgresql_database_url_here
POSTGRES_URL_NON_POOLING=your_postgresql_database_url_non_pooling_here
NEXT_PUBLIC_BASE_URL=https://your-vercel-domain.vercel.app
```

### Tips Deployment

1. Gunakan branch protection untuk branch production
2. Aktifkan preview deployments untuk pull requests
3. Konfigurasikan custom domain setelah deployment berhasil
4. Monitor performa aplikasi dengan Vercel Analytics

### Perubahan Terbaru

#### Fix Platform Compatibility Issue
- Menghapus dependensi `@next/swc-win32-x64-msvc` yang spesifik untuk Windows
- Dependensi ini tidak kompatibel dengan lingkungan Linux di Vercel
- Next.js akan secara otomatis menggunakan versi SWC yang sesuai untuk platform target

#### LINK WEB JADI
https://tournament-app-pi.vercel.app/
