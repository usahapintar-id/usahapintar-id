import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import AnalisisUsahaKuesioner from "@/components/AnalisisUsahaKuesioner";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/analisis-usaha" },
  title: "Analisis Ide Usaha",
  description:
    "Jawab beberapa pertanyaan singkat, dapatkan rekomendasi ide usaha yang cocok dengan modal, waktu, keterampilan, dan sumber daya Anda.",
});

export default function Page() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <ToolPageHeader title="Analisis Usaha" backHref="/" />
          <AnalisisUsahaKuesioner />
        </div>
      </section>
      <Footer />
    </main>
  );
}
