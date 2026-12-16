import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/BottomNav";
import { RecipesProvider } from "@/components/RecipesProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Menu Harian",
  description: "Pintasan ke resep koleksi dan penyusun menu mingguan.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#c2410c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-stone-100 pb-24 text-stone-900 antialiased">
        <RecipesProvider>
          <div className="mx-auto max-w-xl px-3 pt-4">{children}</div>
          <BottomNav />
        </RecipesProvider>
      </body>
    </html>
  );
}
