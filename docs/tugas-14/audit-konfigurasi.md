# Audit Konfigurasi Tugas 14

## Sebelum audit

URL backend ditulis langsung di kode React:

```js
const API_JADWAL = "http://localhost:3000/jadwal";
fetch("http://localhost:3000/ai/jadwal", ...);
const API_AUTH = "http://localhost:3000/auth";
```

CORS backend juga menerima semua origin:

```ts
app.enableCors();
```

## Setelah audit

Frontend membaca alamat backend dari `VITE_API_URL`:

```js
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";
```

Nilai contoh lokal ada di `.env.example`. Saat build production, `VITE_API_URL` harus diisi dengan URL backend yang aktif.

Backend membatasi origin CORS berdasarkan `FRONTEND_URL`:

```ts
const allowedOrigins = (process.env.FRONTEND_URL ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.enableCors({ origin: allowedOrigins });
```

URL frontend production dimasukkan ke environment backend sebagai `FRONTEND_URL`. Daftar origin dapat memuat beberapa alamat yang dipisahkan koma.

`PORT`, `DATABASE_URL`, `JWT_SECRET`, dan `GOOGLE_AI_API_KEY` sudah dibaca dari environment. Backend memakai nilai default `3000` untuk `PORT` saat berjalan lokal; di production host menyediakan port lewat `process.env.PORT`. Nilai rahasia disimpan di file `backend/.env` lokal atau dashboard hosting, bukan di source code. File `.env` tidak boleh di-commit.

`backend/jadwal.http` masih memakai `localhost:3000` khusus untuk mencoba endpoint secara lokal. URL kutipan `https://dummyjson.com/quotes/random` juga tetap menjadi alamat API publik yang memang dipakai fitur kutipan; URL itu bukan secret.

## Risiko jika nilai konfigurasi ditinggalkan di kode

Alamat `localhost` membuat frontend production mengirim request ke komputer pengguna, bukan server backend. Secret yang di-hard-code dapat terbaca siapa pun yang melihat repository atau bundle dan memungkinkan penyalahgunaan akun, database, atau kuota layanan AI. CORS tanpa daftar origin juga memberi akses lintas-origin yang lebih luas dari kebutuhan aplikasi; daftar origin production sebaiknya hanya berisi domain frontend yang dipakai.

## Database production dan migrasi

Database production perlu memakai PostgreSQL terkelola dengan `DATABASE_URL` production tersendiri. Pengembangan lokal dapat memakai `prisma migrate dev` untuk membuat dan menerapkan migrasi saat schema berubah. Production menggunakan `prisma migrate deploy` agar migrasi yang sudah disimpan di repository diterapkan tanpa membuat migrasi baru.
