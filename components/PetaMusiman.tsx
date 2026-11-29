"use client";

import { useState } from "react";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import ToolPageHeader from "./ToolPageHeader";
import { polaMusiman } from "@/lib/musiman";

const arahConfig = {
  naik: { label: "Cenderung naik", color: "text-ledger", bg: "bg-ledger/10", border: "border-ledger/30" },
  turun: { label: "Cenderung turun", color: "text-forest", bg: "bg-forest/10", border: "border-forest/30" },
  campuran: { label: "Bervariasi", color: "text-brass", bg: "bg-brass/10", border: "border-brass/30" },
};

function ArrowIcon({ arah }: { arah: "naik" | "turun" | "campuran" }) {
  if (arah === "naik") {
    return <TrendingUp className="h-5 w-5" />;
  }
  if (arah === "turun") {
    return <TrendingDown className="h-5 w-5" />;
  }
  return <ArrowRight className="h-5 w-5" />;
}

export default function PetaMusiman() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <ToolPageHeader title="Peta Musiman Usaha" backHref="/alat" />

        <div className="mb-4 rounded-xl border border-brass/30 bg-brass-soft px-4 py-3 font-body text-xs leading-relaxed text-ink/80">
          Pola musiman umum tahunan (tanggal Ramadan &amp; Hari Raya bergeser mengikuti kalender Hijriah). Cek harga pangan terkini di{" "}
          <a
            href="https://www.bi.go.id/hargapangan"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-forest underline"
          >
            PIHPS Bank Indonesia
          </a>
          .
        </div>

        {/* Timeline */}
        <div className="relative mt-10">
          <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-ink/15" aria-hidden="true" />

          <div className="space-y-4">
            {polaMusiman.map((p, i) => {
              const cfg = arahConfig[p.arah];
              const isOpen = openIndex === i;
              return (
                <div key={p.nama} className="relative pl-12">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-0 top-1.5 flex h-10 w-10 items-center justify-center rounded-full border-2 ${cfg.border} ${cfg.bg} ${cfg.color} bg-paper`}
                  >
                    <ArrowIcon arah={p.arah} />
                  </div>

                  <button
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className={`w-full rounded-2xl border bg-surface text-left transition ${
                      isOpen ? "border-forest/40 shadow-card" : "border-ink/10 hover:border-ink/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 px-5 py-4">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                          {p.periode}
                        </p>
                        <h2 className="mt-0.5 font-display text-lg font-semibold text-ink">
                          {p.nama}
                        </h2>
                      </div>
                      <span
                        className={`shrink-0 font-mono text-[11px] font-semibold ${cfg.color}`}
                      >
                        {cfg.label}
                      </span>
                    </div>

                    {isOpen && (
                      <div className="border-t border-ink/10 px-5 py-4">
                        <p className="font-body text-sm leading-relaxed text-ink/90">
                          {p.penjelasan}
                        </p>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                              Komoditas terdampak
                            </p>
                            <p className="mt-1.5 font-body text-xs text-ink/80">
                              {p.komoditas.join(" · ")}
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                              Jenis usaha terdampak
                            </p>
                            <p className="mt-1.5 font-body text-xs font-medium text-forest">
                              {p.usahaTerdampak.join(" · ")}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-forest px-6 py-6 text-center text-white">
          <p className="font-display text-lg font-semibold text-white">
            Sudah tahu momentumnya? Hitung harga jualnya
          </p>
          <a
            href="/kalkulator-hpp#kalkulator"
            className="mt-3 inline-flex min-h-[42px] items-center rounded-xl bg-white px-5 py-2.5 font-body text-sm font-semibold text-forest transition hover:bg-paper"
          >
            Buka Kalkulator HPP
          </a>
        </div>
      </div>
    </section>
  );
}
