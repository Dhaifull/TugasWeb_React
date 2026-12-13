# Rancangan Integrasi AI Pekan 13

## Tujuan

Pengguna menulis keterangan bebas tentang jadwal kuliah/tugas. AI mengubahnya menjadi **draft** berisi nama, tanggal, jam, kategori, dan catatan. Pengguna memeriksa serta memperbaiki isinya di form sebelum menekan **Simpan Jadwal**. Endpoint AI hanya menghasilkan draft dan tidak menyimpan ke database.

## Alur dan batas kepercayaan

```mermaid
flowchart LR
  U[Pengguna] -->|teks jadwal| F[React: form draft]
  F -->|POST /ai/jadwal + Bearer token| B[NestJS: DTO, guard, prompt, normalisasi]
  subgraph TRUST[Backend tepercaya: kunci API hanya di backend/.env]
    B
    B -->|HTTPS + GOOGLE_AI_API_KEY| G[Gemini API]
    G -->|JSON hasil model| B
  end
  B -->|draft ter-normalisasi| F
  F -->|pengguna memeriksa lalu klik Simpan Jadwal| J[POST /jadwal]
  J --> DB[(PostgreSQL)]
```

Batas kepercayaan berada di antara aplikasi kita (browser dan backend) dengan layanan Gemini. Browser tidak menerima atau mengirim kunci Gemini. Backend memakai `GOOGLE_AI_API_KEY` dari `backend/.env`. Token login yang sudah ada dipakai untuk melindungi `POST /ai/jadwal` dengan `JwtAuthGuard`.

## Validasi dan penanganan keluaran

- DTO membatasi teks masukan menjadi string yang tidak kosong dan maksimal 500 karakter sebelum permintaan diteruskan.
- Backend meminta JSON dengan lima field jadwal. Fungsi normalisasi hanya mengambil field yang diizinkan, mengecek nama, tanggal `YYYY-MM-DD`, jam `HH:mm`, kategori yang dikenal, dan panjang catatan.
- Field yang tidak sah diberi fallback aman: nama `Jadwal baru`, tanggal/jam kosong agar pengguna melengkapinya, kategori `Pribadi`, dan catatan kosong. Respons model mentah tidak dikirim ke browser.
- Instruksi prompt menyatakan teks pengguna hanya data jadwal dan meminta model mengabaikan perintah yang mencoba mengubah tugas. Normalisasi tetap dilakukan karena keluaran AI tidak dipercaya.
- Jika API key kosong, layanan Gemini gagal, atau balasan tidak dapat dibaca, backend mengembalikan pesan error yang aman. Form menampilkannya tanpa menghentikan aplikasi.

## Keputusan human-in-the-loop

Hasil AI hanya mengisi field form. AI tidak memanggil endpoint penyimpanan dan tidak mengubah database. Pengguna wajib membaca, mengoreksi, lalu menekan tombol simpan yang sudah ada. Ini mencegah tanggal/jam atau nama jadwal yang keliru tersimpan otomatis.

## Ancaman dan mitigasi yang dipilih

- **Prompt injection (LLM01):** instruksi sistem membatasi tugas; input dibatasi; hasil diperlakukan sebagai data tak tepercaya dan dinormalisasi dengan allowlist.
- **Sensitive Information Disclosure (LLM02:2025):** kunci API berada di backend `.env`, tidak pernah dikirim ke browser atau ditampilkan pada error.
- **Improper Output Handling (LLM05:2025):** keluaran model diparse, diperiksa, dibatasi pada field yang diizinkan, lalu dikirim sebagai draft saja.
- **Excessive Agency (LLM06:2025):** endpoint AI tidak memiliki operasi database; penyimpanan tetap memerlukan aksi eksplisit pengguna melalui endpoint jadwal yang sudah dilindungi login.

## Layanan yang dipilih

Gemini API melalui REST `POST https://generativelanguage.googleapis.com/v1beta/interactions` dengan model `gemini-3.7-flash` dan keluaran JSON terstruktur. Backend memakai `fetch` bawaan Node agar alur request tetap sederhana; tidak ada SDK AI tambahan.
