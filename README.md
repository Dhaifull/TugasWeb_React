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
