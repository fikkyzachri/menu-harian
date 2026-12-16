"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { DaftarResep, useCari } from "@/components/RecipeList";
import { StatusData } from "@/components/StatusData";
import { useRecipes } from "@/components/RecipesProvider";

export default function Katalog() {
  const { recipes, status } = useRecipes();
  const [kata, setKata] = useState("");
  const [kategori, setKategori] = useState("");
  const kataTunda = useDeferredValue(kata);

  const daftarKategori = useMemo(
    () => [...new Set(recipes.map((r) => r.kategori || "Tanpa kategori"))].sort((a, b) => a.localeCompare(b, "id")),
    [recipes],
  );
  const disaring = useMemo(
    () => (kategori ? recipes.filter((r) => (r.kategori || "Tanpa kategori") === kategori) : recipes),
    [recipes, kategori],
  );
  const hasil = useCari(disaring, kataTunda);

  return (
    <main className="space-y-3">
      <h1 className="text-2xl font-extrabold">Katalog resep</h1>
      <StatusData />

      <div className="sticky top-0 z-10 -mx-3 space-y-2 bg-stone-100 px-3 py-2">
        <input
          type="search"
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          placeholder="Cari judul resep"
          aria-label="Cari judul resep"
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base"
        />
        <select
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          aria-label="Filter kategori"
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 text-base"
        >
          <option value="">Semua kategori</option>
          {daftarKategori.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      {status === "memuat" && recipes.length === 0 ? (
        <p className="py-8 text-center text-stone-600">Memuat resep…</p>
      ) : status === "gagal" ? null : (
        <DaftarResep hasil={hasil} kosong="Tidak ada resep yang cocok dengan pencarian ini." />
      )}
    </main>
  );
}
