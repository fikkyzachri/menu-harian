import { NextRequest, NextResponse } from "next/server";
import { parseRecipes, SchemaError } from "@/lib/schema";

/** Data Sheet di-cache di server selama 10 menit. `?refresh=1` melewati cache. */
const REVALIDASI_DETIK = 600;
const BATAS_WAKTU_MS = 15_000;

const galat = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: NextRequest) {
  const sumber = process.env.SHEET_CSV_URL?.trim();
  if (!sumber) return galat("SHEET_CSV_URL belum diatur di server.", 500);

  let url: URL;
  try {
    url = new URL(sumber);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
  } catch {
    return galat("SHEET_CSV_URL bukan URL http(s) yang valid.", 500);
  }

  const paksa = req.nextUrl.searchParams.get("refresh") === "1";
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(BATAS_WAKTU_MS),
      ...(paksa ? { cache: "no-store" as const } : { next: { revalidate: REVALIDASI_DETIK } }),
    });
    if (!res.ok) return galat(`Google Sheets menjawab dengan status ${res.status}.`, 502);

    const { rows, skipped } = parseRecipes(await res.text());
    if (rows.length === 0) return galat("Sheet terbaca, tetapi tidak ada resep yang valid.", 502);

    return NextResponse.json(
      { recipes: rows, skipped, fetchedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    if (e instanceof SchemaError) {
      // Pesan ini hanya berisi nama kolom, bukan isi data.
      return galat(e.message, 502);
    }
    return galat("Tidak bisa menghubungi Google Sheets.", 502);
  }
}
