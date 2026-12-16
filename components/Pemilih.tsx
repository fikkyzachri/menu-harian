"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { DaftarResep, useCari } from "./RecipeList";
import { useRecipes } from "./RecipesProvider";
import { NAMA_GRUP } from "@/lib/categories";
import { SLOTS, grupSlot, type SlotKey } from "@/lib/plan";

/** Bottom sheet pemilih resep untuk satu slot. */
export function Pemilih({
  slot,
  judulHari,
  onPilih,
  onKosongkan,
  onTutup,
}: {
  slot: SlotKey;
  judulHari: string;
  onPilih: (id: string) => void;
  onKosongkan: () => void;
  onTutup: () => void;
}) {
  const { pools } = useRecipes();
  const grup = grupSlot(slot);
  const [kata, setKata] = useState("");
  const kataTunda = useDeferredValue(kata);
  const hasil = useCari(pools[grup], kataTunda);
  const label = SLOTS.find((s) => s.key === slot)!.label;

  useEffect(() => {
    const tutupEsc = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tutupEsc);
    const awal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tutupEsc);
      document.body.style.overflow = awal;
    };
  }, [onTutup]);

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/50" onClick={onTutup}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Pilih resep ${label}`}
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex max-h-[88dvh] w-full max-w-xl flex-col rounded-t-3xl bg-stone-100 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex items-center gap-2 px-4 pt-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold">{label}</h2>
            <p className="text-sm text-stone-600">{judulHari}</p>
          </div>
          <button
            type="button"
            onClick={onKosongkan}
            className="min-h-11 rounded-full border border-stone-300 bg-white px-4 text-sm font-semibold"
          >
            Kosongkan
          </button>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup"
            className="min-h-11 min-w-11 rounded-full bg-stone-800 text-lg text-white"
          >
            ✕
          </button>
        </div>
        <div className="px-4 py-3">
          <input
            type="search"
            autoFocus
            value={kata}
            onChange={(e) => setKata(e.target.value)}
            placeholder={`Cari resep ${NAMA_GRUP[grup]}`}
            aria-label="Cari resep"
            className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base"
          />
        </div>
        <div className="overflow-y-auto px-4 pb-4">
          {pools[grup].length === 0 ? (
            <p className="rounded-xl bg-amber-100 px-4 py-4 text-amber-900">
              Belum ada resep kategori {NAMA_GRUP[grup]} di database.
            </p>
          ) : (
            <DaftarResep
              hasil={hasil}
              kosong="Tidak ada resep yang cocok."
              aksi={(r) => (
                <button
                  type="button"
                  onClick={() => onPilih(r.id)}
                  className="min-h-11 shrink-0 rounded-full bg-orange-700 px-5 font-semibold text-white active:bg-orange-800"
                >
                  Pilih
                </button>
              )}
            />
          )}
        </div>
      </div>
    </div>
  );
}
