import Papa from "papaparse";
import type { RecipeTuple } from "./recipe";

/**
 * Pemetaan kolom Sheet -> model. Nama kolom diambil dari header asli tab "Resep"
 * (dicek 2026-12-16). Perhatikan: kolom "Link Resep" hanya berisi teks "Buka resep";
 * URL sebenarnya ada di kolom "URL".
 * Kolom lain (Penulis, Catatan, Catatan Masak, dst.) sengaja diabaikan dan tidak
 * pernah dikirim ke klien.
 */
export const KOLOM = {
  judul: "Judul Resep",
  kategori: "Kategori",
  link: "URL",
} as const;

export class SchemaError extends Error {
  constructor(
    public missing: string[],
    public found: string[],
  ) {
    super(
      `Kolom tidak ditemukan di CSV: ${missing.join(", ")}. ` +
        `Header yang terbaca: ${found.slice(0, 12).join(" | ") || "(kosong)"}`,
    );
  }
}

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

/** Hash 53-bit (cyrb53) -> id pendek yang stabil dari judul + link. */
export function hashId(judul: string, link: string): string {
  const str = `${judul}\u0000${link}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export function validLink(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export interface ParseResult {
  rows: RecipeTuple[];
  /** Baris yang dilewati (judul/link kosong, link bukan http(s), atau duplikat). */
  skipped: number;
}

export function parseRecipes(csv: string): ParseResult {
  const text = csv.charCodeAt(0) === 0xfeff ? csv.slice(1) : csv;
  const { data } = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
  if (data.length === 0) throw new SchemaError(Object.values(KOLOM), []);

  const header = data[0].map(norm);
  const idx = {
    judul: header.indexOf(norm(KOLOM.judul)),
    kategori: header.indexOf(norm(KOLOM.kategori)),
    link: header.indexOf(norm(KOLOM.link)),
  };
  const missing = (Object.keys(KOLOM) as (keyof typeof KOLOM)[])
    .filter((k) => idx[k] < 0)
    .map((k) => KOLOM[k]);
  if (missing.length) throw new SchemaError(missing, data[0].map((h) => h.trim()));

  const rows: RecipeTuple[] = [];
  const seen = new Set<string>();
  let skipped = 0;
  for (const r of data.slice(1)) {
    const judul = (r[idx.judul] ?? "").trim();
    const kategori = (r[idx.kategori] ?? "").trim();
    const link = (r[idx.link] ?? "").trim();
    if (!judul || !link || !validLink(link)) {
      skipped++;
      continue;
    }
    const id = hashId(judul, link);
    if (seen.has(id)) {
      skipped++;
      continue;
    }
    seen.add(id);
    rows.push([id, judul, kategori, link]);
  }
  return { rows, skipped };
}
