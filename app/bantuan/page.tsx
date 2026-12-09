import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  Crown,
  GraduationCap,
  HelpCircle,
  Package,
  Receipt,
  Sparkles,
  Wallet,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import { denganOG } from "@/lib/metadata";
import { EMAIL_KONTAK, mailtoKontak } from "@/lib/situs";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/bantuan" },
  title: "Bantuan & Panduan CuanKit",
  description:
    "Panduan praktis menggunakan CuanKit untuk pelaku UMKM: persiapan profil usaha, hitung HPP, catat kas, buat nota, hingga membuka kembali panduan onboarding.",
});

const PANDUAN_FITUR = [
  {
    href: "/profil-usaha",
    judul: "1. Profil Usaha & Multi-Usaha",
    ringkas:
      "Simpan identitas usaha seperti nama toko, WhatsApp, alamat, dan logo. Jika Anda punya lebih dari satu usaha, pindah usaha aktif dari pemilih usaha di atas halaman agar datanya tidak tercampur.",
    ikon: Building2,
  },
  {
    href: "/produk",
    judul: "2. Pusat Data Produk",
    ringkas:
      "Masukkan daftar barang jualan sekali saja. Data produk otomatis bisa dipilih saat menghitung HPP, membuat nota PDF, mencatat stok barang, dan menampilkan katalog digital.",
    ikon: Package,
  },
  {
    href: "/kalkulator-hpp#kalkulator",
    judul: "3. Kalkulator HPP & Harga Jual",
    ringkas:
      "Hitung modal pokok per porsi atau per produk beserta biaya kemasan dan operasional agar harga jual Anda benar-benar menghasilkan untung.",
    ikon: Calculator,
  },
  {
    href: "/generator-nota",
    judul: "4. Buat Nota Penjualan PDF",
    ringkas:
      "Buat nota rapi untuk pelanggan secara gratis, cetak atau simpan sebagai PDF, lalu kirimkan langsung melalui WhatsApp.",
    ikon: Receipt,
  },
  {
    href: "/buku-kas",
    judul: "5. Buku Kas, Stok & Laporan (Pro)",
    ringkas:
      "Untuk akun CuanKit Pro, catat pemasukan dan pengeluaran harian, pantau stok menipis, kelola utang-piutang, serta lihat ringkasan laporan usaha otomatis.",
    ikon: Wallet,
  },
  {
    href: "/academy",
    judul: "6. Belajar di CuanKit Academy",
    ringkas:
      "Pelajari materi singkat kewirausahaan dan pengelolaan UMKM lengkap dengan contoh kasus, kuis, dan sertifikat penyelesaian.",
    ikon: GraduationCap,
  },
];

export default function BantuanPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <ToolPageHeader title="Bantuan & Panduan Penggunaan" backHref="/" />

          {/* Kartu Buka Kembali Onboarding */}
          <div className="rounded-2xl border border-forest/25 bg-surface p-5 shadow-card sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                    Panduan Persiapan Awal (Onboarding)
                  </h2>
                  <p className="mt-1 max-w-xl font-body text-xs leading-relaxed text-muted sm:text-sm">
                    Baru mulai atau ingin melihat kembali panduan langkah demi
                    langkah menyiapkan profil usaha, produk, HPP, dan transaksi
                    pertama? Anda bisa membukanya kapan saja.
                  </p>
                </div>
              </div>

              <Link
                href="/?panduan=1"
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest sm:text-sm"
              >
                <span>Buka Kembali Panduan</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Panduan Fitur Utama */}
          <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-forest" />
              <h2 className="font-display text-lg font-bold text-ink">
                Cara Menggunakan Fitur Utama CuanKit
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {PANDUAN_FITUR.map((item) => {
                const Icon = item.ikon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-4 transition hover:border-forest/40"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-soft text-forest">
                          <Icon className="h-4 w-4" />
                        </span>
                        <h3 className="font-body text-sm font-semibold text-ink">
                          {item.judul}
                        </h3>
                      </div>
                      <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                        {item.ringkas}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-body text-xs font-semibold text-forest">
                      <span>Buka fitur</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Akun Gratis vs Pro & Kontak */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <Crown className="h-5 w-5 text-brass" />
                <h2 className="font-display text-base font-bold text-ink">
                  Hak Akses Gratis &amp; Pro
                </h2>
              </div>
              <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                Akun <strong>Gratis</strong> sudah mencakup Profil Usaha, Data
                Produk, Kalkulator HPP, BEP, Target Cuan, Nota PDF, dan materi
                dasar CuanKit Academy. Akun <strong>CuanKit Pro</strong> membuka
                Buku Kas Harian, Stok Barang, Utang-Piutang, Katalog Digital,
                Laporan Usaha, dan seluruh materi lanjutan Academy.
              </p>
              <Link
                href="/paket"
                className="mt-3 inline-flex min-h-[40px] items-center gap-1 font-body text-xs font-semibold text-forest hover:underline"
              >
                <span>Lihat detail akun &amp; paket</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="h-5 w-5 text-forest" />
                <h2 className="font-display text-base font-bold text-ink">
                  Butuh Bantuan Langsung?
                </h2>
              </div>
              <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                Jika mengalami kendala saat masuk akun, berpindah usaha, atau
                menghitung data usaha, kirim email ke tim CuanKit dan sertakan
                nama usaha serta halaman yang dibuka.
              </p>
              <a
                href={mailtoKontak("Bantuan Penggunaan CuanKit")}
                className="mt-3 inline-flex min-h-[40px] items-center gap-1 font-body text-xs font-semibold text-forest underline"
              >
                <span>{EMAIL_KONTAK}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
