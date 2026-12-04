import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import RekomendasiAlat from "@/components/RekomendasiAlat";
import { artikelList, getArtikelBySlug } from "@/lib/artikel";
import { denganOG } from "@/lib/metadata";

export function generateStaticParams() {
  return artikelList.map((a) => ({ slug: a.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const artikel = getArtikelBySlug(params.slug);
  if (!artikel) return {};
  return denganOG(
    {
      title: artikel.title,
      alternates: { canonical: `/artikel/${artikel.slug}` },
      description: artikel.excerpt,
    },
    "article"
  );
}

export default function ArtikelDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const artikel = getArtikelBySlug(params.slug);
  if (!artikel) notFound();
  const hrefKalkulator = artikel.slug === "cara-menghitung-hpp-usaha-kuliner-rumahan"
    ? "/kalkulator-hpp?usaha=nasi-goreng#kalkulator"
    : "/kalkulator-hpp#kalkulator";

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: artikel.title,
    description: artikel.excerpt,
    datePublished: artikel.date,
    inLanguage: "id-ID",
    publisher: { "@type": "Organization", name: "CuanKit", url: "https://www.cuankit.id" },
    mainEntityOfPage: `https://www.cuankit.id/artikel/${artikel.slug}`,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Header />
      <article className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <ToolPageHeader title="Edukasi UMKM" backHref="/artikel" />

          <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-8">
            <p className="font-mono text-xs text-muted">
              {artikel.date} · {artikel.readTime}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              {artikel.title}
            </h2>

            <div className="prose-custom mt-6 space-y-4">
              {artikel.content.map((block, i) =>
                block.startsWith("## ") ? (
                  <h3
                    key={i}
                    className="pt-4 font-display text-lg font-semibold text-forest sm:text-xl"
                  >
                    {block.replace("## ", "")}
                  </h3>
                ) : (
                  <p
                    key={i}
                    className="font-body text-sm leading-relaxed text-ink/90 sm:text-base"
                  >
                    {block}
                  </p>
                )
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6">
            <p className="font-display text-lg font-semibold text-ink">
              Sudah tahu HPP usaha Anda?
            </p>
            <p className="mt-1 font-body text-sm text-muted">
              Coba hitung langsung dengan Kalkulator HPP, gratis tanpa daftar.
            </p>
            <Link
              href={hrefKalkulator}
              className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-forest px-5 py-2.5 font-body text-sm font-semibold text-white transition hover:bg-forest-dark"
            >
              Buka Kalkulator HPP
            </Link>
          </div>

          <RekomendasiAlat jenisUsahaId="umum" />
        </div>
      </article>
      <Footer />
    </main>
  );
}
