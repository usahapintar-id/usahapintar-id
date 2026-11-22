import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
      <section className="px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="section-kicker">Etalase &amp; Pemasaran</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl text-balance">
              Katalog Produk Digital &amp; QR Code
            </h1>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted sm:text-base">
              Buat halaman katalog produk usaha Anda lengkap dengan foto, harga, tautan bagikan, QR Code siap cetak, dan tombol pemesanan langsung ke WhatsApp.
            </p>
          </div>

          <div className="mt-8">
            <KatalogManager />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
