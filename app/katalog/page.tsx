import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import KatalogManager from "@/components/KatalogManager";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/katalog" },
  title: "Katalog Produk Digital & QR Code UMKM",
  description:
    "Buat halaman katalog produk online lengkap dengan foto, harga, tombol pesan WhatsApp otomatis, tautan toko, dan QR Code siap cetak.",
});

export default function KatalogPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Katalog Digital" backHref="/" />
          <KatalogManager />
        </div>
      </section>
      <Footer />
    </main>
  );
}
