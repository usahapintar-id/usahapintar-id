import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AcademyCertificateClient from "@/components/AcademyCertificateClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  title: "Verifikasi Sertifikat | CuanKit Academy",
  description:
    "Halaman verifikasi dan unduh sertifikat penyelesaian pembelajaran internal CuanKit Academy.",
});

export default function AcademyCertificatePage({
  params,
}: {
  params: { certNumber: string };
}) {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <AcademyCertificateClient certNumber={params.certNumber} />
        </div>
      </section>
      <Footer />
    </main>
  );
}
