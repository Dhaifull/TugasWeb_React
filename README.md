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
