import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import AsistenAnalisisAI from "@/components/AsistenAnalisisAI";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/asisten-ai" },
  title: "Asisten Analisis Usaha AI untuk UMKM",
  description:
    "Analisis otomatis arus kas pemasukan dan pengeluaran, identifikasi produk paling menguntungkan, evaluasi biaya usaha, dan saran perbaikan praktis.",
});

export default function AsistenAIPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Asisten AI" backHref="/" />
          <AsistenAnalisisAI />
        </div>
      </section>
      <Footer />
    </main>
  );
}
