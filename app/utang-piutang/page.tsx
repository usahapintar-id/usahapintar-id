import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import UtangPiutangManager from "@/components/UtangPiutangManager";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/utang-piutang" },
  title: "Pengelola Utang & Piutang UMKM",
  description:
    "Catat piutang pelanggan dan utang usaha ke supplier, pantau sisa tagihan otomatis, riwayat cicilan pembayaran, dan kirim pengingat WhatsApp.",
});

export default function UtangPiutangPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Utang & Piutang" backHref="/" />
          <UtangPiutangManager />
        </div>
      </section>
      <Footer />
    </main>
  );
}
