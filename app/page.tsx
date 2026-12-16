"use client";

import { useCallback, useEffect, useState } from "react";
import { BukaSumber } from "@/components/RecipeList";
import { Pemilih } from "@/components/Pemilih";
import { StatusData } from "@/components/StatusData";
import { useRecipes } from "@/components/RecipesProvider";
import { NAMA_GRUP } from "@/lib/categories";
import {
  HARI,
  SLOTS,
  acakHari,
  acakMinggu,
  acakSlot,
  atur,
  grupSlot,
  muatPlan,
  simpanPlan,
  type Plan,
  type SlotKey,
} from "@/lib/plan";

const ikonSlot = { lauk: "🍗", sayur: "🥬", tambahan: "🥤", lainnya: "" } as const;

export default function Menu() {
  const { byId, pools, status, recipes } = useRecipes();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [simpanOk, setSimpanOk] = useState(true);
  const [pilih, setPilih] = useState<{ hari: number; slot: SlotKey } | null>(null);

  // Baca rencana dari perangkat setelah halaman tampil (hindari beda render server/klien).
  useEffect(() => {
    const r = muatPlan();
    setPlan(r.plan);
    if (!r.ok) setSimpanOk(false);
  }, []);

  // Simpan setiap kali rencana berubah.
  useEffect(() => {
    if (plan) setSimpanOk(simpanPlan(plan));
  }, [plan]);

  const ubah = useCallback((fn: (p: Plan) => Plan) => {
    setPlan((p) => (p ? fn(p) : p));
  }, []);

  const tutup = useCallback(() => setPilih(null), []);
  const dataSiap = recipes.length > 0;
  const rng = Math.random;

  if (!plan) return <p className="py-10 text-center text-stone-600">Memuat…</p>;

  return (
    <main className="space-y-3">
      <h1 className="text-2xl font-extrabold">Menu mingguan</h1>
      <StatusData />

      {!simpanOk && (
        <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-900">
          Rencana tidak bisa disimpan di perangkat ini. Rencana tetap bisa dipakai, tetapi hilang saat halaman ditutup.
        </p>
      )}

      <button
        type="button"
        disabled={!dataSiap}
        onClick={() => ubah(() => acakMinggu(pools, rng))}
        className="min-h-14 w-full rounded-2xl bg-orange-700 text-lg font-bold text-white shadow active:bg-orange-800 disabled:opacity-50"
      >
        🎲 Acak minggu
      </button>

      {HARI.map((nama, hi) => (
        <section key={nama} className="rounded-2xl bg-white p-3 shadow-sm" aria-label={nama}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">{nama}</h2>
            <button
              type="button"
              disabled={!dataSiap}
              onClick={() => ubah((p) => acakHari(p, pools, hi, rng))}
              className="min-h-11 rounded-full border border-orange-700 px-4 text-sm font-semibold text-orange-800 active:bg-orange-50 disabled:opacity-50"
            >
              🎲 Acak hari
            </button>
          </div>

          <ul className="space-y-2">
            {SLOTS.map((s) => {
              const id = plan.hari[hi][s.key];
              const grup = grupSlot(s.key);
              const r = id ? byId.get(id) : undefined;
              const kosongPool = dataSiap && pools[grup].length === 0;
              const hilang = !!id && !r && dataSiap && status !== "memuat";

              return (
                <li key={s.key} className="rounded-xl bg-stone-50 p-3">
                  <p className="text-xs font-bold tracking-wide text-stone-600 uppercase">
                    {ikonSlot[grup]} {s.label}
                  </p>

                  {r ? (
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPilih({ hari: hi, slot: s.key })}
                        className="min-h-11 min-w-0 flex-1 text-left font-semibold leading-snug break-words"
                      >
                        {r.judul}
                      </button>
                      <BukaSumber link={r.link} />
                    </div>
                  ) : hilang ? (
                    <p className="mt-1 font-semibold text-red-800">Resep tidak ditemukan</p>
                  ) : id ? (
                    <p className="mt-1 text-stone-600">Memuat resep…</p>
                  ) : kosongPool ? (
                    <p className="mt-1 text-amber-900">
                      Belum ada resep kategori {NAMA_GRUP[grup]} di database
                    </p>
                  ) : (
                    <button
                      type="button"
                      disabled={!dataSiap}
                      onClick={() => setPilih({ hari: hi, slot: s.key })}
                      className="mt-1 min-h-11 w-full rounded-lg border border-dashed border-stone-400 text-left text-stone-600 disabled:opacity-50"
                    >
                      &nbsp;Ketuk untuk memilih resep
                    </button>
                  )}

                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      disabled={!dataSiap || kosongPool}
                      onClick={() => ubah((p) => acakSlot(p, pools, hi, s.key, rng))}
                      aria-label={`Acak ${s.label} hari ${nama}`}
                      className="min-h-11 min-w-11 rounded-full border border-stone-300 bg-white text-lg active:bg-stone-100 disabled:opacity-40"
                    >
                      🎲
                    </button>
                    {(r || hilang) && (
                      <>
                        <button
                          type="button"
                          onClick={() => setPilih({ hari: hi, slot: s.key })}
                          className="min-h-11 rounded-full border border-stone-300 bg-white px-4 text-sm font-semibold active:bg-stone-100"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={() => ubah((p) => atur(p, hi, s.key, null))}
                          className="min-h-11 rounded-full border border-stone-300 bg-white px-4 text-sm font-semibold active:bg-stone-100"
                        >
                          Kosongkan
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {pilih && (
        <Pemilih
          slot={pilih.slot}
          judulHari={HARI[pilih.hari]}
          onTutup={tutup}
          onKosongkan={() => {
            ubah((p) => atur(p, pilih.hari, pilih.slot, null));
            tutup();
          }}
          onPilih={(id) => {
            ubah((p) => atur(p, pilih.hari, pilih.slot, id));
            tutup();
          }}
        />
      )}
    </main>
  );
}
