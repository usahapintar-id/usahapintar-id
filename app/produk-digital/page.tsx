import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import ProdukDigitalClient from "@/components/ProdukDigitalClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/produk-digital" },
  title: "Produk Digital UMKM — Template HPP, Pembukuan & Panduan",
  description:
    "Template spreadsheet kalkulator HPP, pembukuan kas dan laba rugi, serta panduan usaha UMKM siap pakai.",
  keywords: [
    "template HPP Excel",
    "template pembukuan UMKM",
    "spreadsheet harga jual",
    "panduan keuangan UMKM",
  ],
});

export default function ProdukDigitalPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Produk Digital UMKM" backHref="/" />
          <ProdukDigitalClient />
        </div>
      </section>
      <Footer />
    </main>
  );
}
