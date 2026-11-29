import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import GeneratorNota from "@/components/GeneratorNota";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/generator-nota" },
  title: "Generator Nota & Invoice UMKM",
  description:
    "Buat nota penjualan toko lengkap dengan logo usaha, hitung total dan diskon otomatis, unduh PDF, dan kirim langsung ke WhatsApp pelanggan.",
});

export default function GeneratorNotaPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Buat Nota & Invoice" backHref="/" />
          <GeneratorNota />
        </div>
      </section>
      <Footer />
    </main>
  );
}
