import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import { databaseUsaha } from "@/lib/databaseUsaha";
import { formatRupiah as rupiah } from "@/lib/hitung";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/template-usaha" },
  title: "Template Usaha",
  description:
    "Pilih template usaha, lihat simulasi modal dan laba, lalu ubah angkanya di Kalkulator HPP CuanKit.",
});

export default function TemplateUsahaPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Template Usaha" backHref="/alat" />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {databaseUsaha.map((usaha) => (
              <article
                key={usaha.id}
                className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-surface p-5 transition hover:border-forest/30"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-body text-xs text-muted">
                        {usaha.kategori} · {usaha.tingkatKesulitan}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-ink">
                        {usaha.nama}
                      </h2>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-paper p-3 font-mono text-xs">
                    <div>
                      <dt className="text-[11px] text-muted">Modal awal</dt>
                      <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                        {rupiah(usaha.modalAwal)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted">Laba / unit</dt>
                      <dd className="mt-0.5 font-semibold text-forest tabular-nums">
                        {rupiah(usaha.hargaJual - usaha.hpp)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted">HPP</dt>
                      <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                        {rupiah(usaha.hpp)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted">Harga jual</dt>
                      <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                        {rupiah(usaha.hargaJual)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/simulasi?usaha=${encodeURIComponent(usaha.id)}`}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest px-3 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
                  >
                    <span>Simulasi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/kalkulator-hpp?usaha=${encodeURIComponent(usaha.id)}#kalkulator`}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
                  >
                    Hitung HPP
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}