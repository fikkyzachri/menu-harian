#!/usr/bin/env python3
"""Ubah ekspor CSV tab "Resep" (Google Sheet) menjadi data.js untuk aplikasi.

Pemakaian:
    python3 scripts/build_data.py resep.csv data.js

Cara mengekspor: buka Google Sheet > pilih tab "Resep" > File > Unduh > CSV.
Kolom yang dipakai: Judul Resep, Kategori, Bahan Utama, Sumber, Di Koleksi Saya, URL.
Bahan Utama yang kosong diisi perkiraan dari judul (ditandai "perkiraan" di aplikasi).
Hanya judul, kategori, bahan, sumber, dan link yang disimpan; isi resep tidak disalin.
"""
import csv
import json
import re
import sys

# Kategori gurih yang bahan utamanya layak diperkirakan.
GURIH = {"Lauk Pauk", "Sayur & Tumisan", "Sup & Soto", "Nasi, Mie & Pasta"}

# Urutan penting: aturan yang lebih atas menang.
ATURAN = [
    ("Ayam & Unggas", ["ayam", "bebek", "itik", "unggas", "kalkun", "puyuh", "sayap", "paha atas"]),
    ("Kambing", ["kambing", "domba", "gule", "sate klathak"]),
    ("Sapi", ["sapi", "daging", "beef", "rendang", "rawon", "bakso", "iga", "sengkel", "dendeng",
              "empal", "semur", "tetelan", "balungan", "kikil", "shortplate", "burger", "steak", "brisket", "gulai kambing"]),
    ("Seafood", ["udang", "cumi", "kepiting", "kerang", "rajungan", "sotong", "lobster", "kijing", "simping"]),
    ("Ikan", ["ikan", "lele", "nila", "gurame", "gurami", "bandeng", "tongkol", "tuna", "salmon", "kembung",
              "patin", "teri", "cakalang", "kakap", "dori", "tenggiri", "bawal", "mujair", "layang", "pindang", "sarden", "baronang"]),
    ("Telur", ["telur", "telor", "omelet", "dadar", "ceplok", "scrambled", "orak-arik", "orak arik"]),
    ("Tahu & Tempe", ["tahu", "tempe", "tempeh", "oncom", "tauco"]),
    ("Sayuran", ["bayam", "kangkung", "sawi", "buncis", "capcay", "cap cay", "kentang", "terong", "labu", "wortel", "kol",
                 "kubis", "brokoli", "jagung", "tauge", "toge", "kacang panjang", "pare", "pakis", "genjer", "daun singkong",
                 "singkong", "sayur", "lodeh", "urap", "pecel", "gado",
                 "jamur", "tomat", "timun", "mentimun", "nangka", "gori", "rebung", "jantung pisang", "melinjo", "kecipir",
                 "labu siam", "oyong", "gambas", "katuk", "kemangi", "lalapan", "salad", "bunga pepaya", "daun pepaya"]),
]


def tebak(judul):
    t = judul.lower()
    for bahan, kata in ATURAN:
        # Cocokkan kata utuh agar "teri" tidak ikut cocok di "catering".
        if any(re.search(r"(?<![a-z])" + re.escape(k) + r"(?![a-z])", t) for k in kata):
            return bahan
    return ""


def main(src, dst):
    with open(src, encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    head = rows[0]
    idx = {n: head.index(n) for n in ["Judul Resep", "Kategori", "Bahan Utama", "Sumber", "Di Koleksi Saya", "URL"]}

    kategori, bahan, sumber, seen, out = [], [], [], set(), []

    def num(lst, v):
        if v not in lst:
            lst.append(v)
        return lst.index(v)

    for r in rows[1:]:
        if not r or len(r) <= idx["URL"]:
            continue
        judul = r[idx["Judul Resep"]].strip()
        url = r[idx["URL"]].strip()
        if not judul or not url or url in seen:
            continue
        seen.add(url)
        kat = r[idx["Kategori"]].strip()
        b = r[idx["Bahan Utama"]].strip()
        est = 0
        if not b and kat in GURIH:
            b = tebak(judul)
            est = 1 if b else 0
        out.append([
            url, judul, num(kategori, kat),
            num(bahan, b) if b else -1, est,
            num(sumber, r[idx["Sumber"]].strip()),
            1 if r[idx["Di Koleksi Saya"]].strip().lower() == "ya" else 0,
        ])

    data = {"kategori": kategori, "bahan": bahan, "sumber": sumber, "resep": out}
    with open(dst, "w", encoding="utf-8") as f:
        f.write("window.DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")

    kosong = sum(1 for o in out if o[3] == -1)
    perkiraan = sum(1 for o in out if o[4])
    print(f"{len(out)} resep | bahan utama kosong: {kosong} | diperkirakan dari judul: {perkiraan}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
