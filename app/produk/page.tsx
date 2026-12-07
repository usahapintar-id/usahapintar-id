import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProdukUsahaManager from "@/components/ProdukUsahaManager";
import ToolPageHeader from "@/components/ToolPageHeader";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/produk" },
  title: "Pusat Data Produk — Master Produk per Profil Usaha",
  description:
    "Kelola daftar produk bersama untuk setiap profil usaha UMKM Anda: nama produk, SKU, satuan, HPP, harga jual, foto, dan status aktif.",
  keywords: [
    "data produk UMKM",
    "master produk CuanKit",
    "daftar harga dan HPP produk",
    "katalog produk internal",
  ],
});

export default function ProdukPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Pusat Data Produk" backHref="/profil-usaha" />
          <ProdukUsahaManager />
        </div>
      </section>
      <Footer />
    </main>
  );
}
