import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProfilUsahaManager from "@/components/ProfilUsahaManager";
import ToolPageHeader from "@/components/ToolPageHeader";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/profil-usaha" },
  title: "Profil Usaha — Multi-Usaha & Pusat Identitas Bisnis",
  description:
    "Buat, edit, dan kelola satu atau lebih profil usaha UMKM Anda. Berpindah usaha aktif dengan mudah serta hubungkan ke Pusat Data Produk.",
  keywords: [
    "profil usaha UMKM",
    "multi usaha CuanKit",
    "identitas bisnis",
    "manajemen toko UMKM",
  ],
});

export default function ProfilUsahaPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Profil Usaha" backHref="/" />
          <ProfilUsahaManager />
        </div>
      </section>
      <Footer />
    </main>
  );
}
