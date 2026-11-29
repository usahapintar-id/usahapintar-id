import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import { artikelList } from "@/lib/artikel";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/artikel" },
  title: "Edukasi & Artikel UMKM",
  description:
    "Panduan dan tips seputar HPP, harga jual, dan pengelolaan biaya produksi untuk UMKM Indonesia.",
});

export default function ArtikelPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <ToolPageHeader title="Edukasi UMKM" backHref="/" />

          <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-surface">
            {artikelList.map((a) => (
              <Link
                key={a.slug}
                href={`/artikel/${a.slug}`}
                className="group flex flex-col gap-2 p-5 transition hover:bg-paper/60"
              >
                <p className="font-mono text-[11px] text-muted">
                  {a.date} · {a.readTime}
                </p>
                <h2 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-forest">
                  {a.title}
                </h2>
                <p className="font-body text-sm leading-relaxed text-muted">
                  {a.excerpt}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 font-body text-xs font-semibold text-forest">
                  <span>Baca panduan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
