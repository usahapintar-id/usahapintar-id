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
      { href: "/buku-kas", nama: "Buku Kas", ringkas: "Pemasukan, pengeluaran & saldo", icon: "wallet" },
      { href: "/generator-nota", nama: "Buat Nota", ringkas: "Nota PDF & kirim WhatsApp", icon: "receipt" },
      { href: "/laporan", nama: "Laporan Keuangan", ringkas: "Grafik arus kas & kesehatan usaha", icon: "barChart" },
      { href: "/stok", nama: "Stok Barang", ringkas: "Pantau stok masuk & keluar", icon: "boxes" },
      { href: "/utang-piutang", nama: "Utang Piutang", ringkas: "Catat kasbon & cicilan", icon: "handCoins" },
      { href: "/katalog", nama: "Katalog Digital", ringkas: "Link toko, QR & order WA", icon: "store" },
    ],
  },
  {
    id: "kalkulator",
    judul: "Kalkulator Biaya & Target",
    items: [
      { href: "/kalkulator-hpp#kalkulator", nama: "Kalkulator HPP", ringkas: "Modal produksi & harga jual", icon: "calculator" },
      { href: "/skala-produksi", nama: "Kalkulator Produksi", ringkas: "Takaran bahan & biaya batch", icon: "sliders" },
      { href: "/kalkulator-bep", nama: "Kalkulator BEP", ringkas: "Titik impas penjualan", icon: "scale" },
      { href: "/target-cuan", nama: "Target Cuan", ringkas: "Target omzet harian & bulanan", icon: "target" },
      { href: "/kalkulator-pinjaman", nama: "Simulasi Pinjaman", ringkas: "Cicilan & bunga KUR", icon: "landmark" },
      { href: "/kalkulator-gaji", nama: "Kalkulator Gaji", ringkas: "Gaji bersih & potongan", icon: "users" },
    ],
  },
  {
    id: "perencanaan",
    judul: "Perencanaan & Produk",
    items: [
      { href: "/analisis-usaha", nama: "Analisis Usaha", ringkas: "Rekomendasi ide sesuai modal", icon: "compass" },
      { href: "/simulasi", nama: "Simulasi Usaha", ringkas: "Uji skenario biaya & harga", icon: "lineChart" },
      { href: "/template-usaha", nama: "Template Usaha", ringkas: "Contoh angka usaha populer", icon: "layoutGrid" },
      { href: "/peta-musiman", nama: "Peta Musiman", ringkas: "Pola permintaan tahunan", icon: "calendarRange" },
      { href: "/produk-digital", nama: "Produk Digital", ringkas: "Template HPP, kas & panduan UMKM", icon: "fileSpreadsheet" },
      { href: "/usaha-saya", nama: "Usaha Saya", ringkas: "Catatan HPP & target tersimpan", icon: "briefcase" },
      { href: "/artikel", nama: "Edukasi UMKM", ringkas: "Panduan praktis HPP & usaha", icon: "bookOpen" },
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
