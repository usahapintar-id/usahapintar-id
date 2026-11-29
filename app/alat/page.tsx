import Link from "next/link";
import type { Metadata } from "next";
import {
  BookOpen,
  Bot,
  Boxes,
  Briefcase,
  Calculator,
  CalendarRange,
  Compass,
  HandCoins,
  Landmark,
  LayoutGrid,
  LineChart,
  Receipt,
  Scale,
  SlidersHorizontal,
  Store,
  Target,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/alat" },
  title: "Alat Bisnis",
  description:
    "Kumpulan tools dan kalkulator UMKM: Buku Kas, Nota, Stok, Utang Piutang, Kalkulator HPP, Produksi, Katalog Digital, dan Analisis Usaha.",
});

type AlatItem = {
  href: string;
  nama: string;
  ringkas: string;
  icon: LucideIcon;
};

const kelompokAlat: { judul: string; items: AlatItem[] }[] = [
  {
    judul: "Operasional & Keuangan",
    items: [
      { href: "/buku-kas", nama: "Buku Kas", ringkas: "Pemasukan, pengeluaran, saldo", icon: Wallet },
      { href: "/generator-nota", nama: "Buat Nota", ringkas: "Nota PDF & kirim WhatsApp", icon: Receipt },
      { href: "/stok", nama: "Stok Barang", ringkas: "Stok masuk, keluar, menipis", icon: Boxes },
      { href: "/utang-piutang", nama: "Utang Piutang", ringkas: "Catat kasbon & cicilan", icon: HandCoins },
      { href: "/katalog", nama: "Katalog Digital", ringkas: "Link toko, QR, order WA", icon: Store },
      { href: "/asisten-ai", nama: "Asisten AI", ringkas: "Analisis keuangan & saran", icon: Bot },
    ],
  },
  {
    judul: "Kalkulator Biaya & Target",
    items: [
      { href: "/kalkulator-hpp#kalkulator", nama: "Kalkulator HPP", ringkas: "Modal produksi & harga jual", icon: Calculator },
      { href: "/skala-produksi", nama: "Kalkulator Produksi", ringkas: "Takaran bahan & estimasi biaya", icon: SlidersHorizontal },
      { href: "/kalkulator-bep", nama: "Kalkulator BEP", ringkas: "Hitung titik impas bulanan", icon: Scale },
      { href: "/target-cuan", nama: "Target Cuan", ringkas: "Target jual harian & bulanan", icon: Target },
      { href: "/kalkulator-pinjaman", nama: "Simulasi Pinjaman", ringkas: "Cicilan & bunga KUR", icon: Landmark },
      { href: "/kalkulator-gaji", nama: "Kalkulator Gaji", ringkas: "Gaji bersih, lembur, potongan", icon: Users },
    ],
  },
  {
    judul: "Perencanaan & Lainnya",
    items: [
      { href: "/analisis-usaha", nama: "Analisis Usaha", ringkas: "Rekomendasi ide sesuai modal", icon: Compass },
      { href: "/simulasi", nama: "Simulasi Usaha", ringkas: "Uji skenario biaya & harga", icon: LineChart },
      { href: "/template-usaha", nama: "Template Usaha", ringkas: "Contoh angka usaha populer", icon: LayoutGrid },
      { href: "/peta-musiman", nama: "Peta Musiman", ringkas: "Pola permintaan tahunan", icon: CalendarRange },
      { href: "/usaha-saya", nama: "Usaha Saya", ringkas: "Catatan HPP & target tersimpan", icon: Briefcase },
      { href: "/artikel", nama: "Edukasi UMKM", ringkas: "Panduan praktis HPP & usaha", icon: BookOpen },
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

          <div className="space-y-8">
            {kelompokAlat.map((kelompok) => (
              <div key={kelompok.judul}>
                <h2 className="mb-3 font-body text-sm font-semibold text-muted">
                  {kelompok.judul}
                </h2>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-3">
                  {kelompok.items.map((a) => {
                    const Icon = a.icon;
                    return (
                      <Link
                        key={a.href}
                        href={a.href}
                        className="group flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-3.5 transition hover:border-forest/40 hover:bg-forest-soft/30 active:scale-[0.98]"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest transition group-hover:bg-forest group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-body text-sm font-semibold text-ink">
                            {a.nama}
                          </p>
                          <p className="truncate font-body text-[11px] text-muted">
                            {a.ringkas}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
