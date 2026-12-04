import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import PaketLanggananClient from "@/components/PaketLanggananClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/paket" },
  title: "Profil Usaha & Paket CuanKit Pro",
  description:
    "Kelola akun usaha, identitas toko untuk nota, paket Gratis Rp0 hingga CuanKit Pro Rp19.900/bulan atau Rp199.000/tahun untuk laporan lanjutan, ekspor CSV, dan backup data.",
  keywords: [
    "CuanKit Pro",
    "aplikasi pembukuan UMKM",
    "backup data usaha",
    "nota penjualan UMKM",
  ],
});

export default function PaketPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Profil & Paket Usaha" backHref="/" />
          <PaketLanggananClient />
        </div>
      </section>
      <Footer />
    </main>
  );
}
