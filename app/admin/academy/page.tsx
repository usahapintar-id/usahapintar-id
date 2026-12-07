import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import AdminAcademyPanel from "@/components/AdminAcademyPanel";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/admin/academy" },
  title: "Panel Admin CuanKit Academy",
  description:
    "Pengelolaan kurikulum, jalur, modul, materi Gratis/Pro, kuis, progres peserta, badge, dan sertifikat CuanKit Academy khusus admin.",
});

export default function AdminAcademyPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader
            title="Panel Admin Academy"
            backHref="/academy"
            backLabel="Kembali ke Academy"
          />
          <AdminAcademyPanel />
        </div>
      </section>
      <Footer />
    </main>
  );
}
