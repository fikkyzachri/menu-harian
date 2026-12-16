"use client";

import { useRecipes } from "./RecipesProvider";

/** Tombol "Muat ulang data" + pesan keadaan (memuat, gagal, memakai data lama). */
export function StatusData() {
  const { status, pesan, sedangMuat, muatUlang, recipes, peringatanCache } = useRecipes();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm text-stone-600">
        <span aria-live="polite">
          {status === "memuat" && "Memuat resep…"}
          {status === "siap" && `${recipes.length.toLocaleString("id-ID")} resep dimuat`}
          {status === "usang" && `${recipes.length.toLocaleString("id-ID")} resep (data lama)`}
          {status === "gagal" && "Resep belum termuat"}
        </span>
        <button
          type="button"
          onClick={muatUlang}
          disabled={sedangMuat}
          className="min-h-11 rounded-full border border-stone-300 bg-white px-4 font-medium text-stone-800 active:bg-stone-100 disabled:opacity-50"
        >
          {sedangMuat ? "Memuat…" : "Muat ulang data"}
        </button>
      </div>

      {status === "usang" && (
        <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-900">
          Data terbaru tidak bisa dibaca ({pesan}). Memakai data terakhir yang berhasil dimuat.
        </p>
      )}
      {status === "gagal" && (
        <div role="alert" className="rounded-xl bg-red-100 px-3 py-3 text-sm text-red-900">
          <p className="font-semibold">Tidak bisa memuat resep.</p>
          <p className="mt-1">{pesan}</p>
          <button
            type="button"
            onClick={muatUlang}
            disabled={sedangMuat}
            className="mt-3 min-h-11 rounded-full bg-red-800 px-5 font-semibold text-white disabled:opacity-50"
          >
            Coba lagi
          </button>
        </div>
      )}
      {peringatanCache && (
        <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-900">
          Penyimpanan di perangkat penuh atau dinonaktifkan, jadi data cadangan tidak tersimpan.
        </p>
      )}
    </div>
  );
}
