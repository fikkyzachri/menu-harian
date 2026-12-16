import { describe, expect, it } from "vitest";
import { hashId, parseRecipes, SchemaError } from "./schema";

const H = "Judul Resep,Kategori,Bahan Utama,Link Resep,URL";

describe("parseRecipes", () => {
  it("memakai kolom URL, bukan 'Link Resep'", () => {
    const { rows } = parseRecipes(`${H}\nAyam Goreng,Lauk Pauk,Ayam,Buka resep,https://cookpad.com/id/resep/1`);
    expect(rows).toHaveLength(1);
    expect(rows[0].slice(1)).toEqual(["Ayam Goreng", "Lauk Pauk", "https://cookpad.com/id/resep/1"]);
  });

  it("menangani koma dan tanda kutip di dalam judul", () => {
    const { rows } = parseRecipes(`${H}\n"Sambal, ""pedas"" mantap",Sambal,,x,https://a.test/1`);
    expect(rows[0][1]).toBe('Sambal, "pedas" mantap');
  });

  it("melewati judul/link kosong, link non-http, dan duplikat; memangkas spasi", () => {
    const csv = [
      H,
      " Tempe Goreng ,Lauk Pauk,,x, https://a.test/1 ",
      ",Lauk Pauk,,x,https://a.test/2",
      "Tanpa link,Lauk Pauk,,x,",
      "Link aneh,Lauk Pauk,,x,ftp://a.test/3",
      "Link teks,Lauk Pauk,,x,Buka resep",
      "Tempe Goreng,Lauk Pauk,,x,https://a.test/1",
      "",
    ].join("\n");
    const { rows, skipped } = parseRecipes(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].slice(1)).toEqual(["Tempe Goreng", "Lauk Pauk", "https://a.test/1"]);
    expect(skipped).toBe(5);
  });

  it("baris pendek tidak merusak parsing", () => {
    const { rows, skipped } = parseRecipes(`${H}\nHanya judul\nOk,Lauk Pauk,,x,https://a.test/9`);
    expect(rows).toHaveLength(1);
    expect(skipped).toBe(1);
  });

  it("melempar SchemaError yang menyebut kolom hilang (mis. CSV berisi halaman HTML)", () => {
    expect(() => parseRecipes("<html><body>Masuk</body></html>")).toThrow(SchemaError);
    expect(() => parseRecipes("Judul Resep,Kategori\na,b")).toThrow(/URL/);
  });

  it("header tidak peka huruf besar-kecil dan BOM", () => {
    const { rows } = parseRecipes("\uFEFFjudul resep,KATEGORI,url\nA,Minuman,https://a.test/1");
    expect(rows).toHaveLength(1);
  });
});

describe("hashId", () => {
  it("stabil dan membedakan judul/link", () => {
    expect(hashId("a", "b")).toBe(hashId("a", "b"));
    expect(hashId("a", "b")).not.toBe(hashId("ab", ""));
    expect(hashId("a", "b")).not.toBe(hashId("a", "c"));
  });
});
