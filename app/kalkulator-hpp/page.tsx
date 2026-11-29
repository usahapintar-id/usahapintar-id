import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import ToolPageHeader from "@/components/ToolPageHeader";
import HPPCalculator from "@/components/HPPCalculator";
import Footer from "@/components/Footer";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/kalkulator-hpp" },
  title: "Kalkulator HPP",
  description:
    "Hitung biaya produksi, HPP per unit, dan harga jual yang masuk akal untuk usaha Anda.",
});

export default function KalkulatorHPPPage() {
  return (
    <main>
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
