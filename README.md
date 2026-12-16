# Menu Harian

Aplikasi web kecil untuk menyusun menu masak Senin sampai Jumat dari koleksi 8.500+ resep. Dibuat untuk Final Project MBCL Cohort 4.

## Cara pakai

1. Buka link aplikasi di HP.
2. Tab **Hari ini** menampilkan menu hari itu. Ketuk **Pilih resep** pada slot yang kosong (Lauk 1, Lauk 2, Sayur, Pelengkap).
3. Di **Katalog**, cari resep (misalnya "ayam kecap"), saring dengan tombol Lauk / Sayur / Pelengkap, kategori, atau bahan, lalu ketuk **Pilih**. **Buka resep** membuka sumber aslinya.
4. Tab **Minggu** menampilkan ringkasan 5 hari. Ketuk satu hari untuk mengubahnya, atau **Salin menu seminggu** untuk dikirim ke WhatsApp.
5. Menu tersimpan di HP yang dipakai. Gunakan **Cadangan** di tab Minggu untuk menyalin atau memulihkan menu.

Catatan: bahan utama bertanda "perkiraan" ditebak dari judul resep dan bisa keliru.

## Struktur

- `index.html`: seluruh aplikasi (tanpa build, tanpa framework).
- `data.js`: data resep hasil ekspor Google Sheet (judul, kategori, bahan utama, sumber, link).
- `scripts/build_data.py`: mengubah ekspor CSV tab "Resep" menjadi `data.js`.

## Memperbarui data resep

1. Buka Google Sheet, pilih tab **Resep**, lalu File > Unduh > CSV.
2. Jalankan: `python3 scripts/build_data.py resep.csv data.js`
3. Unggah ulang folder ini (atau `git push` kalau terhubung ke Vercel).

## Deploy ke Vercel

- **Tanpa Git:** di vercel.com pilih Add New > Project, lalu seret folder ini. Framework preset: Other, tanpa build command.
- **Dengan GitHub:** unggah folder ini ke repo, lalu impor repo di Vercel.

Hasilnya link publik tanpa login yang bisa dibuka siapa pun.

## Batasan versi ini

Belum ada daftar belanja, stok bahan, acak otomatis, pencarian berdasarkan bahan di rumah, dan sinkronisasi antar HP. Isi resep tidak disalin, hanya judul dan link ke sumber.
