# AQUAPIXEL — Platform Wallpaper Akuarium Pixel-Art Interaktif (.HTML)

Platform storefront dan langganan digital Indonesia yang menjual live wallpaper akuarium retro pixel-art berbasis file `.html` mandiri (tanpa ketergantungan eksternal), lengkap dengan autentikasi Supabase, pembayaran Midtrans Snap (QRIS, GoPay, OVO, Virtual Account), dan unduhan aman.

## Fitur Utama
- **Landing Page (`/`)**: Hero 2-kolom dengan monitor interaktif live HTML5 Canvas (4×4 Bayer ordered dithering, klik untuk memberi makan ikan dengan efek ikon ♥/★, penyu, kepiting, peti harta karun, & ganti tema) dan kartu harga (`BELI SATUAN Rp 10.000` & `PAKET FULL PRO Rp 30.000`).
- **Katalog Tema (`/katalog`)**: Pencarian real-time, filter kategori, 12 tema akuarium pixel-art interaktif dengan pagination, modal pratinjau layar penuh (`AQUAPIXEL PREVIEW`), dan tombol beli/unduh.
- **Pembayaran DANA & GoPay**: Transfer langsung ke **`085795699233`** a.n. **Rizqi Maulana Abdul Aziz** (dengan tombol salin nomor 1-klik & konfirmasi WhatsApp) serta dukungan Midtrans Snap.
- **Cara Pakai (`/cara-pakai`)**: Panduan 3 langkah untuk mode Browser (`F11`) serta Desktop Live Wallpaper (**Lively Wallpaper** Windows & **Plash** macOS).
- **Member Dashboard (`/dashboard`)**: Status langganan (`Member Gratis` / `PRO Aktif hingga [Tanggal]`), koleksi wallpaper dengan unduhan `.html` satu klik, dan tabel riwayat transaksi.
- **Standalone HTML5 Live Wallpaper (`standalone-wallpaper/index.html`)**: 100% single-file zero-dependency HTML5 dengan 13 tema bawaan, 4 spesies ikan, penyu, kuda laut, kepiting, kerang mutiara, peti harta karun, ikon bintang/hati, serta shortcut `H` (panel kontrol), `F` (layar penuh), dan `←`/`→` (ganti tema).

## Menjalankan Lokal
1. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase & Midtrans (opsional — jika belum diisi, aplikasi otomatis berjalan dalam mode simulasi lokal agar seluruh alur dapat langsung diuji).
2. Jalankan migrasi database di Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
3. Jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:3000`.

## API Routes
- `POST /api/checkout` — Membuat transaksi Midtrans Snap (`single` Rp 15.000 atau `subscription` Rp 29.000).
- `POST /api/webhooks/midtrans` — Memverifikasi signature SHA-512 Midtrans, memperbarui status transaksi, dan membuka akses tema atau mengaktifkan PRO selama 30 hari.
- `GET /api/download/[themeId]` — Verifikasi otorisasi server-side (`is_free`, tema dimiliki, atau `is_pro` aktif), membuat Signed URL Supabase Storage (atau menghasilkan file `.html` mandiri secara langsung) dengan nama `[slug]-aquapixel.html`.
