import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import { EMAIL_KONTAK, mailtoKontak } from "@/lib/situs";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/privasi" },
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi penggunaan situs CuanKit.",
});

export default function PrivasiPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <ToolPageHeader title="Kebijakan Privasi" backHref="/" />

          <div className="space-y-6 rounded-2xl border border-ink/10 bg-surface p-5 font-body text-sm leading-relaxed text-ink/90 shadow-card sm:p-8 sm:text-base">
            <p className="font-mono text-xs text-muted">
              Terakhir diperbarui: Oktober 2026
            </p>

            <div>
              <h2 className="font-display text-lg font-semibold text-forest">
                Data yang kami proses
              </h2>
              <p className="mt-2">
                Perhitungan di semua kalkulator CuanKit dilakukan langsung di
                perangkat Anda (browser). Jika Anda memilih masuk dengan akun
                Google, catatan Buku Kas, Nota, Stok, Utang-Piutang, dan Katalog
                disimpan aman di akun Anda agar dapat diakses lintas perangkat.
              </p>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-forest">
                Penyimpanan di perangkat Anda
              </h2>
              <p className="mt-2">
                Untuk mode tanpa login, CuanKit menyimpan sementara data di
                penyimpanan lokal browser (localStorage): isian Kalkulator HPP,
                ringkasan terakhir, serta catatan lokal. Anda bisa menghapusnya
                kapan saja dari fitur terkait atau pengaturan browser.
              </p>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-forest">
                Pasang di layar utama (PWA)
              </h2>
              <p className="mt-2">
                CuanKit dapat dipasang sebagai aplikasi di layar utama melalui
                service worker untuk menyimpan halaman offline dasar tanpa
                mengirim data usaha Anda ke pihak luar.
              </p>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-forest">
                Cookie dan analitik
              </h2>
              <p className="mt-2">
                Kami menggunakan analitik agregat untuk memahami pola kunjungan
                secara umum guna meningkatkan kualitas layanan dan tidak
                digunakan untuk mengidentifikasi Anda secara pribadi.
              </p>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-forest">
                Tautan afiliasi &amp; iklan pihak ketiga
              </h2>
              <p className="mt-2">
                Sebagian rekomendasi alat memuat tautan afiliasi (ditandai di
                halaman terkait). Jika diaktifkan, penyedia iklan seperti Google
                AdSense dapat menggunakan cookie yang pengaturannya dapat Anda
                kelola di{" "}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-forest underline"
                >
                  adssettings.google.com
                </a>
                .
              </p>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-forest">
                Perubahan kebijakan &amp; kontak
              </h2>
              <p className="mt-2">
                Kebijakan privasi ini dapat diperbarui sewaktu-waktu. Jika
                memiliki pertanyaan, silakan hubungi{" "}
                <a
                  href={mailtoKontak("Pertanyaan kebijakan privasi CuanKit")}
                  className="font-semibold text-forest underline"
                >
                  {EMAIL_KONTAK}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
