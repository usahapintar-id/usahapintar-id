import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import AlatKatalogClient, {
  type KelompokAlatItem,
} from "@/components/AlatKatalogClient";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/alat" },
  title: "Alat Bisnis UMKM",
  description:
    "Kumpulan tools dan kalkulator UMKM: Kalkulator HPP, Buku Kas, Generator Nota, Analisis Usaha, Stok Barang, Utang Piutang, Katalog Digital, dan Produk Digital.",
  keywords: [
    "alat bisnis UMKM",
    "kalkulator HPP",
    "pembukuan UMKM",
    "nota penjualan",
    "analisis usaha",
  ],
});

const kelompokAlat: KelompokAlatItem[] = [
  {
    id: "utama",
    judul: "Operasional & Keuangan",
    items: [
      { href: "/buku-kas", nama: "Buku Kas", ringkas: "Pemasukan, pengeluaran & saldo", icon: "wallet", tier: "pro" },
      { href: "/generator-nota", nama: "Buat Nota", ringkas: "Gratis cetak, PDF & WhatsApp", icon: "receipt", tier: "gratis" },
      { href: "/laporan", nama: "Laporan Keuangan", ringkas: "Grafik arus kas & ekspor CSV", icon: "barChart", tier: "pro" },
      { href: "/stok", nama: "Stok Barang", ringkas: "Pantau stok masuk & keluar", icon: "boxes", tier: "pro" },
      { href: "/utang-piutang", nama: "Utang Piutang", ringkas: "Catat kasbon & cicilan", icon: "handCoins", tier: "pro" },
      { href: "/katalog", nama: "Katalog Digital", ringkas: "Link toko, QR & order WA", icon: "store", tier: "pro" },
    ],
  },
  {
    id: "kalkulator",
    judul: "Kalkulator Biaya & Target",
    items: [
      { href: "/kalkulator-hpp#kalkulator", nama: "Kalkulator HPP", ringkas: "Modal produksi & harga jual", icon: "calculator", tier: "gratis" },
      { href: "/skala-produksi", nama: "Kalkulator Produksi", ringkas: "Takaran bahan & biaya batch", icon: "sliders", tier: "gratis" },
      { href: "/kalkulator-bep", nama: "Kalkulator BEP", ringkas: "Titik impas penjualan", icon: "scale", tier: "gratis" },
      { href: "/target-cuan", nama: "Target Cuan", ringkas: "Target omzet harian & bulanan", icon: "target", tier: "gratis" },
      { href: "/kalkulator-pinjaman", nama: "Simulasi Pinjaman", ringkas: "Cicilan & bunga KUR", icon: "landmark", tier: "gratis" },
      { href: "/kalkulator-gaji", nama: "Kalkulator Gaji", ringkas: "Gaji bersih & potongan", icon: "users", tier: "gratis" },
    ],
  },
  {
    id: "perencanaan",
    judul: "Perencanaan & Produk",
    items: [
      { href: "/profil-usaha", nama: "Profil Usaha", ringkas: "Kelola 1 atau lebih profil bisnis", icon: "building2", tier: "gratis" },
      { href: "/produk", nama: "Pusat Data Produk", ringkas: "Master produk, HPP & harga jual", icon: "package", tier: "gratis" },
      { href: "/analisis-usaha", nama: "Analisis Usaha", ringkas: "Rekomendasi ide sesuai modal", icon: "compass", tier: "gratis" },
      { href: "/simulasi", nama: "Simulasi Usaha", ringkas: "Uji skenario biaya & harga", icon: "lineChart", tier: "gratis" },
      { href: "/template-usaha", nama: "Template Usaha", ringkas: "Contoh angka usaha populer", icon: "layoutGrid", tier: "gratis" },
      { href: "/peta-musiman", nama: "Peta Musiman", ringkas: "Pola permintaan tahunan", icon: "calendarRange", tier: "gratis" },
      { href: "/produk-digital", nama: "Produk Digital", ringkas: "Template HPP, kas & panduan UMKM", icon: "fileSpreadsheet" },
      { href: "/usaha-saya", nama: "Usaha Saya", ringkas: "Catatan HPP & target tersimpan", icon: "briefcase", tier: "gratis" },
      { href: "/artikel", nama: "Edukasi UMKM", ringkas: "Panduan praktis HPP & usaha", icon: "bookOpen", tier: "gratis" },
    ],
  },
];

export default function AlatPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Semua Tools" backHref="/" />
          <AlatKatalogClient kelompok={kelompokAlat} />
        </div>
      </section>
      <Footer />
    </main>
  );
}
