# Menu Harian

Pintasan ke resep koleksi sekaligus penyusun menu mingguan. Resep dibaca langsung dari Google Sheet "Database Resep Unggulan Cookpad" (tab **Resep**), jadi resep baru otomatis muncul. Aplikasi hanya menyimpan judul, kategori, dan tautan; isi resep tidak disalin.

- Katalog: cari judul, saring kategori, tombol **Buka sumber** (tab baru).
- Menu mingguan: 7 hari x 4 slot (2 lauk, 1 sayur, 1 tambahan). Isi manual atau acak per slot, per hari, atau seminggu.
- Rencana tersimpan di perangkat (localStorage). Tanpa login.

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi SHEET_CSV_URL
npm run dev
```

```bash
npm test          # tes logika (CSV, kategori, pengacakan, penyimpanan)
npm run typecheck
npm run build
```

## Menghubungkan Sheet (`SHEET_CSV_URL`)

1. Di Google Sheet: **File > Bagikan > Publikasikan ke web**.
2. Pilih **hanya tab `Resep`** (bukan "Seluruh dokumen"; tab Meal Plan dan Belanja tidak boleh ikut), format **CSV**, lalu Publikasikan.
3. Salin URL-nya ke `SHEET_CSV_URL` (`.env.local` untuk lokal, Environment Variables di Vercel untuk produksi).

Perhatian privasi: siapa pun yang punya URL itu bisa membaca seluruh isi tab `Resep`, termasuk kolom yang tidak dipakai aplikasi (Penulis, Catatan, Catatan Masak, dst.). Server hanya meneruskan judul, kategori, dan link ke browser, tetapi URL CSV-nya sendiri tetap publik.

## Skema dan kategori

- `lib/schema.ts`: pemetaan kolom Sheet. Memakai kolom `Judul Resep`, `Kategori`, dan `URL`. Jangan ganti ke `Link Resep`: kolom itu hanya berisi teks "Buka resep".
- `lib/categories.ts`: pemetaan kategori Sheet ke grup slot (`lauk`, `sayur`, `tambahan`, `lainnya`). Kategori yang tidak dikenal masuk `lainnya` (hanya tampil di katalog).

## Cache dan data lama

- Server menyimpan hasil ambil CSV selama 10 menit. Tombol **Muat ulang data** melewati cache untuk perangkat yang menekannya.
- Google sendiri butuh beberapa saat untuk memperbarui CSV yang dipublikasikan setelah Sheet diubah.
- Jika Sheet gagal dibaca, aplikasi memakai data terakhir yang berhasil (disimpan di localStorage) dan menampilkan peringatan.

## Struktur

```
app/            halaman (Menu, Katalog) dan GET /api/recipes
components/     komponen UI dan provider data
lib/            schema, categories, plan (acak + simpan), tes
legacy/         aplikasi statis lama (index.html + data.js), tidak dipakai lagi
```
