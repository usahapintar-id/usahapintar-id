import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import ManajemenStok from "@/components/ManajemenStok";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/stok" },
  title: "Manajemen Stok Barang UMKM",
  description:
    "Catat stok barang masuk dan keluar, pantau stok tersedia, harga modal dan jual, peringatan stok menipis, serta riwayat mutasi stok usaha Anda.",
});

export default function StokPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Stok Barang" backHref="/" />
          <ManajemenStok />
        </div>
      </section>
      <Footer />
    </main>
  );
}
