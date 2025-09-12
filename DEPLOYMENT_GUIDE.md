# Deployment ke Vercel

## Prasyarat

1. Akun Vercel (https://vercel.com)
2. Project Next.js ini
3. Database PostgreSQL (bisa menggunakan Neon, Supabase, atau layanan lain)

## Langkah-langkah Deployment

### 1. Persiapkan Environment Variables

Sebelum deployment, pastikan Anda memiliki environment variables berikut:

```env
# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth.js Configuration
NEXTAUTH_SECRET=your_random_nextauth_secret_here
NEXTAUTH_URL=https://your-vercel-domain.vercel.app

# Database Configuration (PostgreSQL)
POSTGRES_PRISMA_URL=your_postgresql_database_url_here
POSTGRES_URL_NON_POOLING=your_postgresql_database_url_non_pooling_here

# Base URL untuk aplikasi
NEXT_PUBLIC_BASE_URL=https://your-vercel-domain.vercel.app
```

### 2. Buat Project di Vercel

1. Kunjungi https://vercel.com/dashboard
2. Klik "New Project"
3. Pilih repository Anda (jika sudah terhubung dengan Git) atau upload project secara manual
4. Konfigurasikan project:
   - Framework Preset: Next.js
   - Root Directory: . (root directory)
   - Output Directory: .next

### 3. Konfigurasi Environment Variables di Vercel

1. Di dashboard project Vercel, klik "Settings"
2. Pilih "Environment Variables" dari sidebar
3. Tambahkan semua environment variables yang diperlukan:
   - GOOGLE_CLIENT_ID
   - GOOGLE_CLIENT_SECRET
   - NEXTAUTH_SECRET
   - NEXTAUTH_URL (gunakan URL Vercel Anda)
   - POSTGRES_PRISMA_URL
   - POSTGRES_URL_NON_POOLING
   - NEXT_PUBLIC_BASE_URL

### 4. Setup Database

Aplikasi ini menggunakan PostgreSQL. Anda bisa menggunakan layanan seperti:

1. **Neon** (rekomendasi):
   - Gratis dengan batasan tertentu
   - Mudah terintegrasi dengan Vercel
   - URL koneksi sudah disediakan

2. **Supabase**:
   - Alternatif gratis yang bagus
   - Menyediakan database PostgreSQL

3. **Railway**:
   - Platform untuk deployment database dan aplikasi
   - Gratis untuk penggunaan kecil

### 5. Deploy ke Vercel

1. Di dashboard project Vercel, klik "Deploy"
2. Jika menggunakan Git, Vercel akan secara otomatis mendeploy setiap kali Anda melakukan push ke repository
3. Untuk deployment manual, klik "Deploy" dan pilih branch yang ingin dideploy

### 6. Setup Domain Kustom (Opsional)

1. Di dashboard project Vercel, klik "Settings"
2. Pilih "Domains" dari sidebar
3. Tambahkan domain kustom Anda
4. Ikuti instruksi untuk konfigurasi DNS

## Konfigurasi Tambahan

### Redirects dan Headers

Aplikasi ini sudah dikonfigurasi dengan redirects dan headers yang aman di `next.config.js`:

- Redirect otomatis dari `/` ke `/dashboard` jika pengguna sudah login
- Security headers untuk melindungi dari serangan umum

### Environment Variables di Vercel

Pastikan environment variables berikut dikonfigurasi dengan benar di Vercel:

| Variable | Description | Contoh |
|----------|-------------|--------|
| GOOGLE_CLIENT_ID | Client ID dari Google OAuth | 1234567890-abcd1234efgh5678.apps.googleusercontent.com |
| GOOGLE_CLIENT_SECRET | Client Secret dari Google OAuth | GOCSPX-abc123def456ghi789 |
| NEXTAUTH_SECRET | Secret untuk enkripsi NextAuth.js | abcdef1234567890 |
| NEXTAUTH_URL | URL lengkap aplikasi | https://tournament-app.vercel.app |
| POSTGRES_PRISMA_URL | URL koneksi database pooling | postgresql://user:pass@host:port/db?sslmode=require |
| POSTGRES_URL_NON_POOLING | URL koneksi database non-pooling | postgresql://user:pass@host:port/db?sslmode=require |
| NEXT_PUBLIC_BASE_URL | URL dasar untuk client-side | https://tournament-app.vercel.app |

## Troubleshooting

### Masalah Umum

1. **Error saat login dengan Google**:
   - Pastikan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET sudah benar
   - Tambahkan domain Vercel ke Authorized Redirect URIs di Google Cloud Console

2. **Database connection error**:
   - Pastikan POSTGRES_PRISMA_URL dan POSTGRES_URL_NON_POOLING sudah benar
   - Pastikan database dapat diakses dari Vercel (firewall settings)

3. **Environment variables tidak terbaca**:
   - Pastikan semua environment variables sudah ditambahkan di Vercel dashboard
   - Restart deployment setelah menambahkan environment variables

4. **Build error**:
   - Pastikan semua dependensi sudah terinstall dengan benar
   - Cek log build di Vercel untuk detail error

5. **Platform compatibility error (@next/swc-win32-x64-msvc)**:
   - Dependensi ini telah dihapus dari package.json karena tidak kompatibel dengan lingkungan Linux di Vercel
   - Next.js akan secara otomatis menggunakan versi SWC yang sesuai untuk platform target

### Tips

1. Gunakan environment variables yang berbeda untuk production dan development
2. Aktifkan preview deployments untuk pull requests
3. Gunakan Vercel Analytics untuk monitoring performa
4. Konfigurasikan custom domain setelah deployment berhasil

## Integrasi CI/CD

Jika menggunakan Git:

1. Vercel akan secara otomatis membuat preview deployment untuk setiap pull request
2. Merge ke branch utama akan memicu production deployment
3. Anda bisa mengkonfigurasi ini di project settings > Git

## Biaya

- Vercel: Gratis untuk hobby projects
- Database: Tergantung penyedia (Neon, Supabase, dll. memiliki tier gratis)
- Domain: Opsional, bisa menggunakan domain gratis .vercel.app

## Performa dan Optimasi

Aplikasi Next.js ini sudah dioptimalkan untuk:
- Static Site Generation (SSG) dan Server-Side Rendering (SSR)
- Image optimization
- Font optimization
- Automatic code splitting