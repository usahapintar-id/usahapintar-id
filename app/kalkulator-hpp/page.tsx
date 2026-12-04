import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import ToolPageHeader from "@/components/ToolPageHeader";
import HPPCalculator from "@/components/HPPCalculator";
import Footer from "@/components/Footer";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/kalkulator-hpp" },
  title: "Kalkulator HPP & Penentu Harga Jual UMKM",
  description:
    "Kalkulator HPP gratis untuk UMKM: hitung biaya bahan baku, overhead, modal per unit, harga jual ideal, BEP, dan estimasi keuntungan usaha.",
  keywords: [
    "kalkulator HPP",
    "harga jual",
    "BEP",
    "keuntungan usaha",
    "cara menghitung HPP",
  ],
});

const hppSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Kalkulator HPP CuanKit",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://www.cuankit.id/kalkulator-hpp",
  offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
};

export default function KalkulatorHPPPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hppSchema) }}
      />
      <Header />
      <section className="px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Kalkulator HPP" backHref="/" />
        </div>
      </section>
      <HPPCalculator />
      <Footer />
    </main>
  );
}
