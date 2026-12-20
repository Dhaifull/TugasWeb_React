# Rencana Deployment Tugas 14

## Layanan yang dipilih

- **Frontend React/Vite:** Vercel sebagai static site.
- **Backend NestJS:** Render sebagai Node web service.
- **PostgreSQL production:** Neon. Untuk koneksi sederhana dengan Prisma 6, gunakan direct connection string Neon ber-SSL (`sslmode=require`) untuk `DATABASE_URL`.

Vercel mendukung build Vite dan meng-host direktori `dist`. Render menjalankan Node web service, tetapi layanan gratis dapat tidur setelah 15 menit tanpa request dan perlu waktu bangun kembali. Neon menyediakan paket gratis tanpa batas waktu, dengan batas compute dan penyimpanan. Batas layanan gratis perlu dicatat saat menganalisis risiko deployment.

## Variabel environment

| Layanan | Nama | Nilai yang dipasang |
| --- | --- | --- |
| Vercel | `VITE_API_URL` | URL HTTPS backend Render, tanpa path endpoint |
| Render | `DATABASE_URL` | Direct connection string PostgreSQL Neon dengan SSL |
| Render | `JWT_SECRET` | Secret acak yang kuat dan berbeda dari development |
| Render | `GOOGLE_AI_API_KEY` | API key Gemini |
| Render | `FRONTEND_URL` | URL HTTPS frontend Vercel |
| Render | `PORT` | Diatur otomatis oleh Render; aplikasi sudah membaca `process.env.PORT` |

`VITE_API_URL` bersifat publik karena masuk ke bundle browser. Jangan pernah menaruh `JWT_SECRET`, `DATABASE_URL`, atau `GOOGLE_AI_API_KEY` pada variabel berawalan `VITE_`.

## Pengaturan service

### Backend di Render

- Root directory: `backend`
- Build command: `npm ci && npx prisma generate && npm run build`
- Start command: `npx prisma migrate deploy && npm run start:prod`
- Environment variables: pasang nilai production dari tabel di atas.

Perintah migrasi deploy sebelum server dijalankan. Prisma menerapkan migrasi yang sudah ada pada `backend/prisma/migrations`; perintah ini tidak membuat migrasi baru.

### Frontend di Vercel

- Root directory: repository root
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL` dengan URL backend Render.

Sesudah domain Vercel tersedia, masukkan URL itu sebagai `FRONTEND_URL` di Render. Deploy ulang backend, lalu uji login, daftar jadwal, dan fitur AI dari domain publik. Periksa tab Network untuk memastikan request menuju URL production dan respons CORS berhasil.

## Yang masih perlu dicatat saat deployment

Isi `docs/tugas-14/laporan.md` setelah URL production tersedia. Catat URL frontend/backend, screenshot aplikasi publik dengan AI, screenshot Network untuk CORS, dan satu kendala nyata beserta diagnosisnya. Jika tidak ada kendala, jelaskan risiko terbesar yang Anda lihat dari hasil pengujian.
