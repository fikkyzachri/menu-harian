import { grupDari, type Grup } from "./categories";

/** Bentuk ringkas yang dikirim API dan disimpan di cache: [id, judul, kategori, link]. */
export type RecipeTuple = [string, string, string, string];

export interface Recipe {
  id: string;
  judul: string;
  kategori: string;
  link: string;
  grup: Grup;
  /** Teks huruf kecil untuk pencarian. */
  cari: string;
}

export function toRecipe([id, judul, kategori, link]: RecipeTuple): Recipe {
  return {
    id,
    judul,
    kategori,
    link,
    grup: grupDari(kategori),
    cari: judul.toLowerCase(),
  };
}

export function isTuple(x: unknown): x is RecipeTuple {
  return (
    Array.isArray(x) &&
    x.length === 4 &&
    x.every((v) => typeof v === "string")
  );
}
