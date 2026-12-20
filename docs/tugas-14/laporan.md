# Laporan Tugas 14 - Deployment Aplikasi Web Full-Stack

## URL production

- Frontend: isi setelah deploy Vercel.
- Backend: isi setelah deploy Render.
- Database production: PostgreSQL terkelola di Neon.

## Bukti aplikasi dan CORS

Tambahkan screenshot aplikasi DailyFlow aktif pada domain publik dengan fitur AI yang berfungsi. Tambahkan screenshot tab Network yang menunjukkan request dari frontend ke backend berhasil tanpa error CORS.

## Audit konfigurasi

Sebelum audit, URL backend frontend dan origin CORS ditulis atau dibuka langsung di kode. Sesudah audit, alamat API dibaca dari `VITE_API_URL`; backend membatasi origin berdasarkan `FRONTEND_URL`. `DATABASE_URL`, `JWT_SECRET`, dan `GOOGLE_AI_API_KEY` tetap berada di environment backend, bukan pada kode frontend. Rincian dan potongan kode ada di `audit-konfigurasi.md`.

Jika secret tertinggal di repository publik, orang lain dapat memakai akses database, membuat token dengan secret yang diketahui, atau memakai kuota API AI. URL localhost juga tidak mengarah ke backend production saat frontend dibuka oleh pengguna.

## Database dan migrasi

Database production menggunakan PostgreSQL terkelola di Neon dengan koneksi TLS. Di development, `prisma migrate dev` digunakan untuk membuat serta menerapkan migrasi baru. Di production, `prisma migrate deploy` hanya menerapkan berkas migrasi yang sudah dibuat dan disimpan di repository.

## Kendala deployment

Isi setelah deployment dengan satu kendala yang benar-benar ditemui, cara diagnosis, dan akar penyebabnya. Jika deployment berjalan lancar, ganti bagian ini dengan titik rawan paling berisiko dan alasannya.
