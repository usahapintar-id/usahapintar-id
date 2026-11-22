import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
      <section className="px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="section-kicker">Analisis Cerdas UMKM</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl text-balance">
              Asisten Analisis Usaha AI
            </h1>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted sm:text-base">
              Baca kesehatan pemasukan dan pengeluaran Anda, temukan produk dengan keuntungan terbaik, dan dapatkan saran perbaikan yang mudah dipraktikkan.
            </p>
          </div>

          <div className="mt-8">
            <AsistenAnalisisAI />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
