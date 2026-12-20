# DailyFlow

DailyFlow adalah aplikasi pencatatan jadwal kuliah, tugas, dan kegiatan pribadi. Pengguna dapat menambah, melihat, mengubah, menghapus, mencari, serta menyaring jadwal. Aplikasi juga menampilkan kutipan harian dari API publik.

## Tugas 7 - Konsumsi API eksternal

Saya menggunakan endpoint `https://dummyjson.com/quotes/random` untuk mengambil satu kutipan beserta nama penulisnya. Saya memilih API ini karena kutipan harian cocok ditampilkan sebagai penyemangat saat pengguna membuka DailyFlow. Endpoint ini dapat digunakan tanpa API key. Kutipan yang berhasil diambil disimpan di browser untuk hari itu, sehingga tidak berubah setiap kali halaman dimuat ulang.

Proses request ditangani oleh fungsi `muatKutipanHarian` di `src/components/AktivitasApi.jsx`. Fungsi tersebut mengatur state loading sebelum request, menampilkan kutipan jika berhasil, dan menampilkan pesan error serta tombol coba lagi jika request gagal.

## Tugas 9 - NestJS dan MVC

Data utama yang dikelola backend adalah **Jadwal**, dengan field `id`, `nama`, `tanggal`, `jam`, `kategori`, dan `catatan`. Data backend disimpan sementara di array pada `JadwalService`, jadi data akan kosong kembali ketika server dimulai ulang.

Backend memakai pola MVC NestJS: `JadwalController` menerima request HTTP dan meneruskannya ke `JadwalService`; `Jadwal` menjadi representasi data; DTO memvalidasi data masuk. Controller menggunakan dependency injection untuk memakai service.

Endpoint yang tersedia:

| Method | Endpoint | Kegunaan |
| --- | --- | --- |
| `POST` | `/jadwal` | Menambah jadwal |
| `GET` | `/jadwal` | Melihat semua jadwal |
| `GET` | `/jadwal/:id` | Melihat satu jadwal |
| `PATCH` | `/jadwal/:id` | Mengubah jadwal |
| `DELETE` | `/jadwal/:id` | Menghapus jadwal |

DTO memakai `class-validator` untuk memeriksa jenis dan isi field, termasuk nama, format tanggal, format jam, kategori, serta catatan opsional. `ValidationPipe` diaktifkan secara global pada `src/main.ts`. Backend mengembalikan `NotFoundException` jika id tidak ditemukan dan `ConflictException` jika nama, tanggal, dan jam jadwal yang sama sudah tercatat.

Frontend React mengirim request ke backend menggunakan `fetch()`. Form tambah dan ubah memakai `POST` dan `PATCH`, sedangkan aksi hapus memakai `DELETE`. Daftar jadwal dimuat dari `GET`.

### Menjalankan aplikasi

Jalankan backend dan frontend di terminal yang berbeda.

```powershell
cd backend
npm install
npm run start:dev
```

```powershell
npm install
npm run dev
```

Backend berjalan di `http://localhost:3000`, sedangkan frontend Vite menampilkan alamat lokalnya di terminal.

### Pengujian endpoint

Buka `backend/jadwal.http` di VS Code dengan ekstensi REST Client. Jalankan request satu per satu dari atas ke bawah. Request tersebut mencakup tambah, lihat semua, lihat detail, ubah, hapus, serta pemeriksaan validasi, jadwal duplikat, dan id yang tidak ditemukan. Simpan screenshot request dan response di `docs/tugas-9/`, misalnya `01-tambah.png`, `02-daftar.png`, `03-detail.png`, `04-ubah.png`, `05-hapus.png`, dan screenshot untuk dua error, sebelum mengumpulkan tugas.

Screenshot tugas konsumsi API eksternal sebelumnya tersimpan di `docs/tugas-7/`.

## Tugas 10 - PostgreSQL dan Prisma ORM

Pada tahap ini, data Jadwal disimpan di PostgreSQL menggunakan Prisma ORM. Model `Jadwal` ada di `backend/prisma/schema.prisma`. `PrismaService` didaftarkan melalui `PrismaModule`, lalu dipakai oleh `JadwalService`; controller Tugas 9 tetap menggunakan endpoint yang sama. Operasi tambah, baca, ubah, dan hapus sekarang memakai Prisma Client, sehingga data tetap tersimpan setelah backend dimulai ulang.

### Menyiapkan database lokal

1. Jalankan PostgreSQL dan buat database bernama `dailyflow` melalui pgAdmin atau `psql`.
2. Dari folder `backend`, salin `.env.example` menjadi `.env`, lalu ganti `YOUR_PASSWORD` dengan password PostgreSQL lokal Anda.
3. Pasang dependensi dan jalankan migrasi pertama:

```powershell
npm.cmd install
npx.cmd prisma migrate dev --name init
```

Migrasi membuat tabel `Jadwal` dari schema Prisma. Jangan masukkan file `.env` ke repository karena berisi kredensial lokal.

Setelah migrasi selesai, jalankan backend dengan `npm.cmd run start:dev` dari folder `backend`, lalu frontend dengan `npm.cmd run dev` dari folder utama proyek. Backend tetap tersedia di `http://localhost:3000` dan frontend menggunakan alamat Vite yang ditampilkan di terminal.

Lampirkan screenshot tahapan pembuatan database, hasil migrasi dan tabel, pengujian CRUD, serta tampilan aplikasi pada desktop dan mobile di `docs/screenshots/`.

## Pekan 11 - JWT Auth dan Keamanan Dasar

Pekan ini DailyFlow memiliki registrasi dan login. Pengguna mendaftar dengan email dan password; backend menyimpan password dalam bentuk hash bcrypt pada kolom `password_hash` di tabel `users`. Login yang berhasil mengembalikan `accessToken` JWT. Frontend menyimpan token di `localStorage` dan mengirimkannya sebagai `Authorization: Bearer <token>` saat mengakses endpoint jadwal.

Endpoint `POST /auth/register` dan `POST /auth/login` dapat diakses tanpa token. Seluruh endpoint `/jadwal` memakai `JwtAuthGuard`; tanpa token atau token yang tidak valid, backend mengembalikan HTTP 401. Pastikan secret `JWT_SECRET` di file `backend/.env` terisi dan jangan unggah file `.env` ke Git. `.env.example` hanya berisi contoh nilai.

Saya menambahkan Helmet pada `backend/src/main.ts` untuk mengirim security header dasar. Untuk mengurangi risiko SQL injection, akses database di `JadwalService` dan `AuthService` menggunakan operasi Prisma Client seperti `findMany`, `findUnique`, `create`, dan `update`, bukan menyusun query SQL dari gabungan input pengguna.

### Uji manual dan bukti screenshot Pekan 11

Jalankan PostgreSQL, backend dari folder `backend` (`npm.cmd run start:dev`), lalu frontend dari folder proyek (`npm.cmd run dev`). Gunakan Postman untuk mengambil bukti berikut:

1. Daftarkan pengguna melalui `POST http://localhost:3000/auth/register` dengan JSON `{"email":"nama@example.com","password":"password123"}`.
2. `POST http://localhost:3000/auth/login` dengan email dan password yang sama; screenshot response berisi `accessToken`.
3. `GET http://localhost:3000/jadwal` tanpa Authorization; screenshot status `401`.
4. Ulangi `GET /jadwal` setelah memilih Authorization > Bearer Token dan menempelkan access token; screenshot header/token dan response berhasil.
5. Di pgAdmin, buka tabel `users` lalu tampilkan kolom `password_hash`; screenshot yang menunjukkan nilainya berupa hash, bukan password pendaftaran. Pada Postman, sertakan pula bagian Headers yang memperlihatkan security header dari Helmet (bisa satu screenshot bersama request berhasil).

Di dokumen pengumpulan PDF/Word, sertakan link repository, bukti-bukti yang diminta soal, serta penjelasan singkat di atas (maksimal satu halaman). Jangan menampilkan secret JWT atau password PostgreSQL pada screenshot.

## Pekan 12 - Testing dan Optimisasi Performa

### Fungsi dan kontrak

Unit test frontend berada di `src/utils/jadwal.test.js`. Tiga fungsi JavaScript murni yang diuji:

1. `filterJadwal`: mencari nama tanpa membedakan huruf besar/kecil, memangkas spasi pencarian, dan dapat membatasi hasil berdasarkan kategori. Jika input daftar bukan array, hasilnya array kosong.
2. `urutkanJadwal`: mengurutkan jadwal berdasarkan tanggal dan jam dari terdekat atau terlama, serta tidak mengubah urutan array masukan.
3. `formatTanggal`: mengubah tanggal ISO yang valid ke format tanggal Bahasa Indonesia dan mengembalikan `Tanggal tidak valid` untuk input yang salah.

Masing-masing fungsi memiliki tiga test memakai pola Arrange-Act-Assert. Jalankan dengan:

```powershell
npm.cmd test
```

Hasil terakhir: **9 test lulus, 0 gagal**. Untuk membuat report visual hasil test, jalankan `npm.cmd run test:report`. Screenshot report ada di `docs/screenshots/tugas-12/hasil-unit-test.png`.

### Optimisasi yang diterapkan

- Pencarian nama jadwal memakai debounce 300 ms agar filter tidak dihitung ulang untuk setiap ketikan.
- `useMemo` menyimpan hasil pilihan kategori dan daftar yang sudah difilter/diurutkan sampai data atau pilihan filter berubah.

Perubahan ini mengurangi pekerjaan berulang saat mencari dan menyaring daftar yang panjang. Optimisasi berfokus pada interaksi daftar jadwal, bukan tampilan login saat halaman pertama kali dibuka.

### Audit Lighthouse

Audit dilakukan pada build production lokal, untuk preset mobile dan desktop, sebelum serta setelah optimisasi. Temuan Lighthouse sebelum perubahan: render-blocking request dengan estimasi penghematan **160 ms** dan network dependency tree yang menyarankan agar rantai request penting dipersingkat. Setelah perubahan, insight render-blocking masih ada dengan estimasi **150 ms**; tidak ada perubahan pada rantai request utama.

| Audit | Sebelum | Sesudah |
| --- | ---: | ---: |
| Skor Performance mobile | 100 | 100 |
| Skor Performance desktop | 100 | 100 |
| First Contentful Paint mobile | 0,8 dtk | 0,8 dtk |
| Largest Contentful Paint mobile | 0,8 dtk | 0,8 dtk |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |

Skor awal sudah maksimum dan halaman yang diaudit adalah halaman login, sehingga optimisasi pencarian daftar tidak mengubah skor muat awal. Dampaknya ada saat pengguna mengetik dan saat daftar jadwal lebih banyak: pencarian ditunda sebentar dan hasil filter/urut tidak dihitung ulang pada render yang tidak terkait.

Screenshot report Lighthouse sebelum/sesudah dan tampilan aplikasi desktop/mobile tersedia di `docs/screenshots/tugas-12/`.

## Tugas 13 - Integrasi AI

Fitur **Buat Draft** mengubah keterangan singkat menjadi draft jadwal melalui endpoint backend `POST /ai/jadwal`. Kunci Gemini hanya disimpan di `backend/.env` dengan nama `GOOGLE_AI_API_KEY`; jangan masukkan nilai kunci ke repository. Setelah menambahkan atau mengosongkan key untuk pengujian error, mulai ulang backend. Endpoint AI memerlukan login, dan draft harus diperiksa lalu disimpan sendiri melalui tombol **Simpan Jadwal**.

Rancangan dan jawaban laporan ada di `docs/tugas-13/`. Screenshot bukti dan PDF gabungan pengumpulan ada di `docs/tugas-13/screenshots/` dan `output/pdf/Tugas-13-Laporan-dan-Bukti.pdf`.

## Tugas 14 - Deployment full-stack

URL API frontend dibaca dari `VITE_API_URL` dan origin CORS backend dari `FRONTEND_URL`. Audit hard-coded config dan rencana deployment ada di `docs/tugas-14/`. Untuk database production, gunakan PostgreSQL managed dan terapkan migrasi tersimpan dengan `npx prisma migrate deploy`.
