import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import AcademyHubClient from "@/components/AcademyHubClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/academy" },
  title: "CuanKit Academy — Belajar Usaha, Selangkah Lebih Maju",
  description:
    "Pusat pembelajaran microlearning kewirausahaan dan pengelolaan UMKM Indonesia: Jalur Mulai Usaha dan Kembangkan Usaha, studi kasus nyata, kuis, badge, dan sertifikat.",
  keywords: [
    "belajar bisnis UMKM",
    "kursus HPP UMKM",
    "CuanKit Academy",
    "microlearning wirausaha",
  ],
});

export default function AcademyPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="CuanKit Academy" backHref="/" />
          <AcademyHubClient />
        </div>
      </section>
      <Footer />
    </main>
  );
}
