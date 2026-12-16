/**
 * Pemetaan nilai kolom "Kategori" di Sheet -> grup slot.
 * Ubah di sini jika ingin memindahkan kategori. Kunci ditulis huruf kecil;
 * spasi berlebih diabaikan saat mencocokkan.
 *
 * lauk     -> 2 slot lauk
 * sayur    -> 1 slot sayur
 * tambahan -> 1 slot tambahan (sambal, cemilan, minuman, dessert)
 * lainnya  -> hanya tampil di katalog, tidak ikut pengacakan
 */
export type Grup = "lauk" | "sayur" | "tambahan" | "lainnya";

export const PEMETAAN_KATEGORI: Record<string, Grup> = {
  "lauk pauk": "lauk",
  "nasi, mie & pasta": "lauk",

  "sayur & tumisan": "sayur",
  "sup & soto": "sayur",

  "sambal, saus & bumbu": "tambahan",
  "camilan & gorengan": "tambahan",
  "minuman": "tambahan",
  "dessert & puding": "tambahan",

  "kue basah & jajanan pasar": "lainnya",
  "kue kering": "lainnya",
  "roti, cake & bakery": "lainnya",
};

export const NAMA_GRUP: Record<Grup, string> = {
  lauk: "lauk",
  sayur: "sayur",
  tambahan: "tambahan",
  lainnya: "lainnya",
};

function normal(k: string): string {
  return k.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Kategori yang tidak dikenal masuk "lainnya" (tidak dibuang). */
export function grupDari(kategori: string): Grup {
  return PEMETAAN_KATEGORI[normal(kategori)] ?? "lainnya";
}
