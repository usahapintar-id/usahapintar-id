import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import { EMAIL_KONTAK, mailtoKontak } from "@/lib/situs";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/tentang" },
  title: "Tentang Kami",
  description:
    "CuanKit adalah platform gratis untuk membantu UMKM Indonesia menghitung HPP dan menentukan harga jual yang tepat.",
});

export default function TentangPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <ToolPageHeader title="Tentang CuanKit" backHref="/" />

          <div className="space-y-5 rounded-2xl border border-ink/10 bg-surface p-5 font-body text-sm leading-relaxed text-ink/90 shadow-card sm:p-8 sm:text-base">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
              Kenapa kami membuat CuanKit
            </h2>
            <p>
              CuanKit lahir dari pengamatan sederhana: banyak pelaku UMKM di
              Indonesia yang usahanya ramai pembeli, tapi kesulitan menjelaskan
              ke mana perginya keuntungan. Salah satu penyebab paling umum adalah
              harga jual yang ditentukan tanpa perhitungan biaya produksi yang
              jelas.
            </p>
            <p>
              Kami percaya alat bantu keuangan usaha seharusnya sederhana,
              gratis, dan bisa dipakai siapa saja tanpa latar belakang akuntansi.
              Karena itu, CuanKit dirancang agar langsung siap dipakai dari
              smartphone maupun laptop.
            </p>
            <p>
              CuanKit adalah platform belajar dan mengelola usaha yang terbagi
              dalam dua layanan utama: <strong>CuanKit Academy</strong> untuk
              mempelajari dasar membangun hingga mengembangkan usaha secara
              bertahap, serta <strong>CuanKit Tools</strong> untuk
              mempraktikkannya lewat kalkulator HPP, pembuatan nota, pencatatan
              kas, stok, dan laporan keuangan dari smartphone maupun laptop.
            </p>
            <h2 className="pt-2 font-display text-lg font-semibold text-forest">
              Hubungi kami
            </h2>
            <p>
              Punya saran, menemukan kendala, atau butuh bantuan? Kirim email ke{" "}
              <a
                href={mailtoKontak("Masukan untuk CuanKit")}
                className="font-semibold text-forest underline"
              >
                {EMAIL_KONTAK}
              </a>
              . Untuk laporan kendala, sertakan halaman terkait agar lebih cepat
              kami periksa.
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
