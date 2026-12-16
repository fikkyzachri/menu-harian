import { afterEach, describe, expect, it, vi } from "vitest";
import { grupDari } from "./categories";
import {
  KUNCI_PLAN,
  SLOTS,
  acakHari,
  acakMinggu,
  acakSlot,
  buatPools,
  muatPlan,
  planKosong,
  rapikanPlan,
  simpanPlan,
} from "./plan";
import { toRecipe, type Recipe } from "./recipe";

const buat = (kat: string, n: number): Recipe[] =>
  Array.from({ length: n }, (_, i) => toRecipe([`${kat}-${i}`, `R ${kat} ${i}`, kat, `https://a.test/${kat}${i}`]));

const semua = [
  ...buat("Lauk Pauk", 6),
  ...buat("Sayur & Tumisan", 4),
  ...buat("Minuman", 3),
  ...buat("Kue Kering", 5),
];
const pools = buatPools(semua);
const grupId = (id: string | null) => semua.find((r) => r.id === id)?.grup;

// RNG deterministik sederhana.
const seed = (s: number) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);

describe("kategori", () => {
  it("memetakan, tidak peka huruf/spasi, dan kategori asing masuk lainnya", () => {
    expect(grupDari("Lauk Pauk")).toBe("lauk");
    expect(grupDari("  sayur  &  tumisan ")).toBe("sayur");
    expect(grupDari("Minuman")).toBe("tambahan");
    expect(grupDari("Sup & Soto")).toBe("lauk");
    expect(grupDari("Kue Kering")).toBe("lainnya");
    expect(grupDari("Kategori baru")).toBe("lainnya");
    expect(grupDari("")).toBe("lainnya");
  });
});

describe("pengacakan", () => {
  it("acak minggu: 7 hari x 4 slot, tiap slot dari grup yang sesuai, dua lauk berbeda", () => {
    for (let s = 1; s <= 50; s++) {
      const p = acakMinggu(pools, seed(s));
      expect(p.hari).toHaveLength(7);
      for (const h of p.hari) {
        expect(grupId(h.lauk1)).toBe("lauk");
        expect(grupId(h.lauk2)).toBe("lauk");
        expect(grupId(h.sayur)).toBe("sayur");
        expect(grupId(h.tambahan)).toBe("tambahan");
        expect(h.lauk1).not.toBe(h.lauk2);
      }
    }
  });

  it("acak satu slot hanya mengubah slot itu, dan lauk tidak kembar dengan saudaranya", () => {
    const awal = acakMinggu(pools, seed(7));
    for (let s = 1; s <= 50; s++) {
      const p = acakSlot(awal, pools, 3, "lauk2", seed(s));
      expect(p.hari[3].lauk1).toBe(awal.hari[3].lauk1);
      expect(p.hari[3].lauk2).not.toBe(p.hari[3].lauk1);
      expect(p.hari[3].sayur).toBe(awal.hari[3].sayur);
      expect(p.hari.filter((_, i) => i !== 3)).toEqual(awal.hari.filter((_, i) => i !== 3));
    }
  });

  it("acak satu hari tidak menyentuh hari lain", () => {
    const awal = acakMinggu(pools, seed(1));
    const p = acakHari(awal, pools, 2, seed(99));
    expect(p.hari.filter((_, i) => i !== 2)).toEqual(awal.hari.filter((_, i) => i !== 2));
  });

  it("grup hanya punya satu resep: aturan lauk berbeda diabaikan", () => {
    const kecil = buatPools(buat("Lauk Pauk", 1));
    const h = acakHari(planKosong(), kecil, 0, seed(1)).hari[0];
    expect(h.lauk1).toBe(h.lauk2);
    expect(h.lauk1).not.toBeNull();
  });

  it("grup kosong menghasilkan slot kosong tanpa error", () => {
    const tanpaSayur = buatPools([...buat("Lauk Pauk", 3), ...buat("Minuman", 2)]);
    const p = acakMinggu(tanpaSayur, seed(3));
    expect(p.hari.every((h) => h.sayur === null && h.lauk1 && h.tambahan)).toBe(true);
    expect(acakSlot(p, tanpaSayur, 0, "sayur", seed(1)).hari[0].sayur).toBeNull();
  });

  it("resep 'lainnya' tidak pernah terpilih", () => {
    const p = acakMinggu(pools, seed(5));
    const dipakai = p.hari.flatMap((h) => SLOTS.map((s) => h[s.key]));
    expect(dipakai.some((id) => grupId(id) === "lainnya")).toBe(false);
  });
});

describe("penyimpanan", () => {
  afterEach(() => vi.unstubAllGlobals());

  const fakeStorage = (init: Record<string, string> = {}) => {
    const m = new Map(Object.entries(init));
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
    };
  };

  it("simpan lalu muat mengembalikan rencana yang sama", () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const p = acakMinggu(pools, seed(2));
    expect(simpanPlan(p)).toBe(true);
    expect(muatPlan()).toEqual({ plan: p, ok: true });
  });

  it("localStorage rusak/ditolak: tidak melempar, ok=false", () => {
    const rusak = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    vi.stubGlobal("localStorage", rusak);
    expect(muatPlan().ok).toBe(false);
    expect(muatPlan().plan).toEqual(planKosong());
    expect(simpanPlan(planKosong())).toBe(false);
  });

  it("JSON rusak atau versi lain jatuh ke rencana kosong", () => {
    vi.stubGlobal("localStorage", fakeStorage({ [KUNCI_PLAN]: "{bukan json" }));
    expect(muatPlan()).toEqual({ plan: planKosong(), ok: false });
    expect(rapikanPlan({ versi: 2, hari: [] })).toBeNull();
  });

  it("nilai tidak valid pada satu slot tidak merusak slot/hari lain", () => {
    const p = rapikanPlan({
      versi: 1,
      hari: [{ lauk1: "a", lauk2: 123, sayur: "", tambahan: null }, "rusak", null],
    })!;
    expect(p.hari).toHaveLength(7);
    expect(p.hari[0]).toEqual({ lauk1: "a", lauk2: null, sayur: null, tambahan: null });
    expect(p.hari[1]).toEqual(planKosong().hari[1]);
  });
});
