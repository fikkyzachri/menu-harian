import type { Grup } from "./categories";
import type { Recipe } from "./recipe";

export const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

export const SLOTS = [
  { key: "lauk1", label: "Lauk 1", grup: "lauk" },
  { key: "lauk2", label: "Lauk 2", grup: "lauk" },
  { key: "sayur", label: "Sayur", grup: "sayur" },
  { key: "tambahan", label: "Tambahan", grup: "tambahan" },
] as const satisfies readonly { key: string; label: string; grup: Grup }[];

export type SlotKey = (typeof SLOTS)[number]["key"];
export type Hari = Record<SlotKey, string | null>;
export interface Plan {
  versi: 1;
  hari: Hari[];
}
export type Pools = Record<Grup, Recipe[]>;
export type Rng = () => number;

export const KUNCI_PLAN = "menu-harian:v1:plan";

export const grupSlot = (k: SlotKey): Grup => SLOTS.find((s) => s.key === k)!.grup;

export function hariKosong(): Hari {
  return { lauk1: null, lauk2: null, sayur: null, tambahan: null };
}

export function planKosong(): Plan {
  return { versi: 1, hari: HARI.map(hariKosong) };
}

export function buatPools(recipes: Recipe[]): Pools {
  const p: Pools = { lauk: [], sayur: [], tambahan: [], lainnya: [] };
  for (const r of recipes) p[r.grup].push(r);
  return p;
}

/** Pilih satu resep acak. `hindari` dilewati selama masih ada pilihan lain. */
export function pilihAcak(pool: Recipe[], rng: Rng, hindari?: string | null): string | null {
  if (pool.length === 0) return null;
  const kandidat = hindari && pool.length > 1 ? pool.filter((r) => r.id !== hindari) : pool;
  return kandidat[Math.floor(rng() * kandidat.length)].id;
}

const salinHari = (p: Plan, i: number): Plan => ({
  versi: 1,
  hari: p.hari.map((h, j) => (j === i ? { ...h } : h)),
});

export function atur(plan: Plan, hari: number, slot: SlotKey, id: string | null): Plan {
  const n = salinHari(plan, hari);
  n.hari[hari][slot] = id;
  return n;
}

export function acakSlot(plan: Plan, pools: Pools, hari: number, slot: SlotKey, rng: Rng): Plan {
  const h = plan.hari[hari];
  // Dua lauk di hari yang sama sebaiknya berbeda.
  const saudara = slot === "lauk1" ? h.lauk2 : slot === "lauk2" ? h.lauk1 : null;
  return atur(plan, hari, slot, pilihAcak(pools[grupSlot(slot)], rng, saudara));
}

export function acakHari(plan: Plan, pools: Pools, hari: number, rng: Rng): Plan {
  const h = hariKosong();
  h.lauk1 = pilihAcak(pools.lauk, rng);
  h.lauk2 = pilihAcak(pools.lauk, rng, h.lauk1);
  h.sayur = pilihAcak(pools.sayur, rng);
  h.tambahan = pilihAcak(pools.tambahan, rng);
  return { versi: 1, hari: plan.hari.map((x, i) => (i === hari ? h : x)) };
}

export function acakMinggu(pools: Pools, rng: Rng): Plan {
  let p = planKosong();
  for (let i = 0; i < HARI.length; i++) p = acakHari(p, pools, i, rng);
  return p;
}

/** Cek bentuk data tersimpan; nilai yang tidak valid menjadi kosong, bukan merusak rencana lain. */
export function rapikanPlan(x: unknown): Plan | null {
  if (!x || typeof x !== "object") return null;
  const o = x as { versi?: unknown; hari?: unknown };
  if (o.versi !== 1 || !Array.isArray(o.hari)) return null;
  const hari = HARI.map((_, i) => {
    const src = (o.hari as unknown[])[i];
    const h = hariKosong();
    if (src && typeof src === "object") {
      for (const s of SLOTS) {
        const v = (src as Record<string, unknown>)[s.key];
        h[s.key] = typeof v === "string" && v ? v : null;
      }
    }
    return h;
  });
  return { versi: 1, hari };
}

export function muatPlan(): { plan: Plan; ok: boolean } {
  try {
    const t = localStorage.getItem(KUNCI_PLAN);
    if (!t) return { plan: planKosong(), ok: true };
    return { plan: rapikanPlan(JSON.parse(t)) ?? planKosong(), ok: true };
  } catch {
    return { plan: planKosong(), ok: false };
  }
}

export function simpanPlan(plan: Plan): boolean {
  try {
    localStorage.setItem(KUNCI_PLAN, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}
