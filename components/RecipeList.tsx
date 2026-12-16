"use client";

import { useMemo, useState } from "react";
import type { Recipe } from "@/lib/recipe";

export function BukaSumber({ link }: { link: string }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-orange-700 px-4 text-sm font-semibold text-orange-800 active:bg-orange-50"
    >
      Buka sumber
    </a>
  );
}

const UKURAN_HALAMAN = 50;

/**
 * Daftar resep dengan pencarian judul. Hanya menampilkan sebagian dulu
 * (katalog bisa berisi ribuan resep), sisanya lewat "Tampilkan lebih banyak".
 */
export function useCari(recipes: Recipe[], kata: string): Recipe[] {
  return useMemo(() => {
    const k = kata.trim().toLowerCase();
    if (!k) return recipes;
    const bagian = k.split(/\s+/);
    return recipes.filter((r) => bagian.every((b) => r.cari.includes(b)));
  }, [recipes, kata]);
}

export function DaftarResep({
  hasil,
  aksi,
  kosong,
}: {
  hasil: Recipe[];
  /** Tombol di tiap baris; default "Buka sumber". */
  aksi?: (r: Recipe) => React.ReactNode;
  kosong: string;
}) {
  const [batas, setBatas] = useState(UKURAN_HALAMAN);
  // Kembali ke halaman pertama saat daftar berubah (pencarian/filter baru).
  const [daftarLama, setDaftarLama] = useState(hasil);
  if (daftarLama !== hasil) {
    setDaftarLama(hasil);
    setBatas(UKURAN_HALAMAN);
  }

  if (hasil.length === 0) {
    return <p className="rounded-xl bg-white px-4 py-6 text-center text-stone-600">{kosong}</p>;
  }
  return (
    <div>
      <p className="mb-2 text-sm text-stone-600">{hasil.length.toLocaleString("id-ID")} resep</p>
      <ul className="space-y-2">
        {hasil.slice(0, batas).map((r) => (
          <li key={r.id} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-snug break-words">{r.judul}</p>
              <p className="text-sm text-stone-600">{r.kategori || "Tanpa kategori"}</p>
            </div>
            {aksi ? aksi(r) : <BukaSumber link={r.link} />}
          </li>
        ))}
      </ul>
      {batas < hasil.length && (
        <button
          type="button"
          onClick={() => setBatas((b) => b + UKURAN_HALAMAN)}
          className="mt-3 min-h-12 w-full rounded-full border border-stone-300 bg-white font-semibold text-stone-800 active:bg-stone-100"
        >
          Tampilkan lebih banyak
        </button>
      )}
    </div>
  );
}
