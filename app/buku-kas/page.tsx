import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import BukuKasHarian from "@/components/BukuKasHarian";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/buku-kas" },
  title: "Buku Kas Harian & Pembukuan UMKM",
  description:
    "Pembukuan UMKM praktis: catat pemasukan dan pengeluaran harian, pantau saldo bersih dan keuntungan usaha otomatis, serta ekspor laporan kas.",
  keywords: ["pembukuan UMKM", "buku kas harian", "keuntungan usaha", "arus kas UMKM"],
});

export default function BukuKasPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Buku Kas Harian" backHref="/" />
          <BukuKasHarian />
        </div>
      </section>
      <Footer />
    </main>
  );
}
