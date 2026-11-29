"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bacaRingkasanHPP } from "@/lib/simulasi";
import { formatRupiah as rupiah, hitungTargetLaba, angkaNonNegatif } from "@/lib/hitung";
import TombolSimpanUsaha from "./TombolSimpanUsaha";
import ToolPageHeader from "./ToolPageHeader";
import { buatEntriUsaha, hrefSimulasi } from "@/lib/usahaSaya";

export default function TargetCuan() {
  const [targetBulanan, setTargetBulanan] = useState(3000000);
  const [biayaTetap, setBiayaTetap] = useState(0);
  const [hargaJual, setHargaJual] = useState(15000);
  const [hpp, setHpp] = useState(9000);
  const [namaUsaha, setNamaUsaha] = useState<string | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ringkasan = bacaRingkasanHPP();
    const hppAwal = Number(params.get("hpp")) || (ringkasan ? ringkasan.hppVariabel ?? ringkasan.hpp : undefined);
    const hargaAwal = Number(params.get("harga")) || ringkasan?.hargaJual;
    const biayaTetapParam = Number(params.get("biayaTetap"));
    if (hppAwal !== undefined) setHpp(Math.round(hppAwal));
    if (hargaAwal !== undefined) setHargaJual(Math.round(hargaAwal));
    if (biayaTetapParam > 0) setBiayaTetap(biayaTetapParam);
    const nama = (params.get("nama") ?? "").trim().slice(0, 80) || ringkasan?.nama;
    if (nama) setNamaUsaha(nama);
  }, []);

  const h = hitungTargetLaba(targetBulanan, biayaTetap, hargaJual, hpp);
  const targetHarian = targetBulanan / 30;

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ToolPageHeader title="Target Cuan" backHref="/alat" />

        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
            <div>
              <label htmlFor="target-1" className="block font-body text-xs font-semibold text-ink">
                Target laba bersih / bulan (Rp)
              </label>
              <input
                id="target-1"
                type="number"
                min={0}
                value={targetBulanan}
                placeholder="3000000"
                onChange={(e) => setTargetBulanan(angkaNonNegatif(e.target.value))}
                className="mt-1.5 app-input-mono"
              />
            </div>

            <div>
              <label htmlFor="target-2" className="block font-body text-xs font-semibold text-ink">
                Biaya tetap / bulan (opsional)
              </label>
              <input
                id="target-2"
                type="number"
                min={0}
                value={biayaTetap === 0 ? "" : biayaTetap}
                placeholder="0"
                onChange={(e) => setBiayaTetap(angkaNonNegatif(e.target.value))}
                className="mt-1.5 app-input-mono"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="target-3" className="block font-body text-xs font-semibold text-ink">
                  Harga jual / unit (Rp)
                </label>
                <input
                  id="target-3"
                  type="number"
                  min={0}
                  value={hargaJual}
                  placeholder="15000"
                  onChange={(e) => setHargaJual(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>

              <div>
                <label htmlFor="target-4" className="block font-body text-xs font-semibold text-ink">
                  HPP / unit (Rp)
                </label>
                <input
                  id="target-4"
                  type="number"
                  min={0}
                  value={hpp}
                  placeholder="9000"
                  onChange={(e) => setHpp(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
              <p className="font-body text-xs text-muted">Target penjualan harian</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-forest">
                {h.bisaHitung ? `${h.unitHarian} unit/hari` : "Belum untung"}
              </p>
              <p className="mt-1 font-body text-xs text-muted">
                {h.bisaHitung
                  ? `Estimasi laba ${rupiah(h.labaBersihEstimasi)}/bln`
                  : "Harga jual harus lebih besar dari HPP."}
              </p>

              <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">Target laba harian</dt>
                  <dd className="tabular-nums text-ink">{rupiah(targetHarian)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Laba / unit</dt>
                  <dd className="tabular-nums text-ink">{rupiah(h.labaPerUnit)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Target mingguan</dt>
                  <dd className="tabular-nums text-ink">{h.bisaHitung ? `${h.unitMingguan} unit` : "-"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Target bulanan</dt>
                  <dd className="tabular-nums text-ink">{h.bisaHitung ? `${h.unitBulanan} unit` : "-"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Omzet harian</dt>
                  <dd className="tabular-nums text-ink">{rupiah(h.omzetHarian)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt className="text-ink">Omzet bulanan</dt>
                  <dd className="tabular-nums text-forest">{rupiah(h.omzetBulanan)}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={hrefSimulasi({ nama: namaUsaha, hpp, harga: hargaJual, biayaTetap, penjualan: h.unitHarian }, "target")}
                className="inline-flex h-10 items-center rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
              >
                Simulasikan Usaha
              </Link>
              <Link
                href="/analisis-usaha"
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Analisis Usaha
              </Link>
            </div>

            <TombolSimpanUsaha
              key={namaUsaha ?? "baru"}
              namaAwal={namaUsaha ?? "Usaha dari Target Cuan"}
              buatEntri={(nama) =>
                buatEntriUsaha({
                  nama,
                  hpp,
                  harga: hargaJual,
                  penjualan: h.unitHarian,
                  biayaTetap: biayaTetap > 0 ? biayaTetap : undefined,
                  targetLaba: targetBulanan,
                })
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
