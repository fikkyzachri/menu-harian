"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { isTuple, toRecipe, type Recipe, type RecipeTuple } from "@/lib/recipe";
import { buatPools, type Pools } from "@/lib/plan";

const KUNCI_CACHE = "menu-harian:v1:recipes";

export type Status = "memuat" | "siap" | "usang" | "gagal";

interface Nilai {
  recipes: Recipe[];
  byId: Map<string, Recipe>;
  pools: Pools;
  status: Status;
  /** Pesan galat terakhir (jika ada). */
  pesan: string | null;
  sedangMuat: boolean;
  peringatanCache: boolean;
  muatUlang: () => void;
}

const Ctx = createContext<Nilai | null>(null);

export function useRecipes(): Nilai {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRecipes harus di dalam RecipesProvider");
  return v;
}

function bacaCache(): RecipeTuple[] | null {
  try {
    const t = localStorage.getItem(KUNCI_CACHE);
    if (!t) return null;
    const d: unknown = JSON.parse(t);
    return Array.isArray(d) && d.every(isTuple) ? (d as RecipeTuple[]) : null;
  } catch {
    return null;
  }
}

export function RecipesProvider({ children }: { children: React.ReactNode }) {
  const [tuples, setTuples] = useState<RecipeTuple[] | null>(null);
  const [status, setStatus] = useState<Status>("memuat");
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [peringatanCache, setPeringatanCache] = useState(false);
  const adaData = useRef(false);

  const ambil = useCallback(async (paksa: boolean) => {
    setSedangMuat(true);
    try {
      const res = await fetch(paksa ? "/api/recipes?refresh=1" : "/api/recipes");
      const body = (await res.json().catch(() => null)) as
        | { recipes?: unknown; error?: string }
        | null;
      if (!res.ok || !body || !Array.isArray(body.recipes) || !body.recipes.every(isTuple)) {
        throw new Error(body?.error ?? `Server menjawab status ${res.status}.`);
      }
      const data = body.recipes as RecipeTuple[];
      adaData.current = true;
      setTuples(data);
      setStatus("siap");
      setPesan(null);
      try {
        localStorage.setItem(KUNCI_CACHE, JSON.stringify(data));
        setPeringatanCache(false);
      } catch {
        setPeringatanCache(true);
      }
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal memuat data.");
      setStatus(adaData.current ? "usang" : "gagal");
    } finally {
      setSedangMuat(false);
    }
  }, []);

  useEffect(() => {
    // Tampilkan data tersimpan lebih dulu agar layar tidak kosong saat memuat.
    const cache = bacaCache();
    if (cache && cache.length > 0) {
      adaData.current = true;
      setTuples(cache);
    }
    void ambil(false);
  }, [ambil]);

  const recipes = useMemo(() => (tuples ?? []).map(toRecipe), [tuples]);
  const byId = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const pools = useMemo(() => buatPools(recipes), [recipes]);

  const nilai = useMemo<Nilai>(
    () => ({
      recipes,
      byId,
      pools,
      status,
      pesan,
      sedangMuat,
      peringatanCache,
      muatUlang: () => void ambil(true),
    }),
    [recipes, byId, pools, status, pesan, sedangMuat, peringatanCache, ambil],
  );

  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}
