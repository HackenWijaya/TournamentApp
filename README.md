# Fullstack Authentication Example with Next.js and NextAuth.js

This is the starter project for the fullstack tutorial with Next.js and Prisma. You can find the final version of this project in the [`final`](https://github.com/prisma/blogr-nextjs-prisma/tree/final) branch of this repo.


🔹 Struktur Role & Menu
1. User (Player / Peserta)

UI: ada Sidebar + Header (ini namanya biasanya "Dashboard Layout")
Menu:

View Tournaments → daftar turnamen yang tersedia.

History → turnamen yang pernah diikuti.

Apply Organizer → kirim permintaan jadi organizer.

2. Organizer (Penyelenggara)

UI: sama, pakai Dashboard Layout (Sidebar + Header).
Menu:

View Tournaments

History

Create Tournament → bikin turnamen baru.

Karena dia sudah jadi organizer, menu Apply Organizer otomatis hilang.

3. Admin

UI: juga Dashboard Layout.
Menu:

View Tournaments

History

Create Tournament

Manage Users → CRUD User & Organizer.

Manage Tournaments → CRUD semua turnamen (punya semua organizer).