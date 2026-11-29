"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bacaRingkasanHPP } from "@/lib/simulasi";
import TombolUnduh from "./TombolUnduh";
import TombolSimpanUsaha from "./TombolSimpanUsaha";
import ToolPageHeader from "./ToolPageHeader";
import { buatEntriUsaha, hrefSimulasi, hrefTarget } from "@/lib/usahaSaya";
import { hitungRingkasan, formatRupiah as rupiah, angkaNonNegatif } from "@/lib/hitung";

export default function KalkulatorBEP() {
  const [biayaTetap, setBiayaTetap] = useState<number>(2000000);
  const [hargaJual, setHargaJual] = useState<number>(9000);
  const [biayaVariabel, setBiayaVariabel] = useState<number>(6000);
  const [penjualanHarian, setPenjualanHarian] = useState<number>(20);
  const [modalAwal, setModalAwal] = useState<number>(0);
  const [namaUsaha, setNamaUsaha] = useState<string | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ringkasan = bacaRingkasanHPP();
    const hpp = Number(params.get("hpp")) || (ringkasan?.hppVariabel ?? ringkasan?.hpp);
    const harga = Number(params.get("harga")) || ringkasan?.hargaJual;
    const biayaTetapParam = Number(params.get("biayaTetap"));
    if (hpp !== undefined) setBiayaVariabel(hpp);
    if (harga !== undefined) setHargaJual(harga);
    if (biayaTetapParam > 0) setBiayaTetap(biayaTetapParam);
    const modalParam = Number(params.get("modalAwal"));
    if (modalParam > 0) setModalAwal(modalParam);
    const jualParam = Number(params.get("penjualan"));
    if (jualParam > 0) setPenjualanHarian(jualParam);
    const nama = (params.get("nama") ?? "").trim().slice(0, 80) || ringkasan?.nama;
    if (nama) setNamaUsaha(nama);
  }, []);

  const ringkasan = hitungRingkasan({
    modalAwal,
    biayaTetap,
    hpp: biayaVariabel,
    harga: hargaJual,
    penjualanHarian,
  });
  const marginKontribusi = ringkasan.labaPerUnit;
  const bepUnit = ringkasan.bepUnitBulanan;
  const bepRupiah = bepUnit * hargaJual;
  const hariMenujuBep =
    bepUnit > 0 && penjualanHarian > 0 ? Math.ceil(bepUnit / penjualanHarian) : 0;

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ToolPageHeader title="Kalkulator BEP" backHref="/alat" />

        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
            <div>
              <label htmlFor="bep-1" className="block font-body text-xs font-semibold text-ink">
                Biaya tetap per bulan (Rp)
              </label>
              <input
                id="bep-1"
                type="number"
                min={0}
                value={biayaTetap}
                placeholder="2000000"
                onChange={(e) => setBiayaTetap(angkaNonNegatif(e.target.value))}
                className="mt-1.5 app-input-mono"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bep-3" className="block font-body text-xs font-semibold text-ink">
                  Harga jual / unit (Rp)
                </label>
                <input
                  id="bep-3"
                  type="number"
                  min={0}
                  value={hargaJual}
                  placeholder="9000"
                  onChange={(e) => setHargaJual(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>

              <div>
                <label htmlFor="bep-4" className="block font-body text-xs font-semibold text-ink">
                  Biaya variabel / unit (Rp)
                </label>
                <input
                  id="bep-4"
                  type="number"
                  min={0}
                  value={biayaVariabel}
                  placeholder="6000"
                  onChange={(e) => setBiayaVariabel(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bep-2" className="block font-body text-xs font-semibold text-ink">
                  Estimasi jual / hari (unit)
                </label>
                <input
                  id="bep-2"
                  type="number"
                  min={0}
                  value={penjualanHarian}
                  placeholder="20"
                  onChange={(e) => setPenjualanHarian(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>

              <div>
                <label htmlFor="bep-5" className="block font-body text-xs font-semibold text-ink">
                  Modal awal (opsional)
                </label>
                <input
                  id="bep-5"
                  type="number"
                  min={0}
                  value={modalAwal === 0 ? "" : modalAwal}
                  placeholder="0"
                  onChange={(e) => setModalAwal(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div
              id="ringkasan-bep"
              className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6"
            >
              <p className="font-body text-xs text-muted">Titik impas bulanan</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-forest">
                {marginKontribusi > 0 ? Math.ceil(bepUnit) : "—"} unit/bln
              </p>
              {marginKontribusi > 0 ? (
                <p className="mt-1 font-body text-xs text-muted">
                  Setara omzet {rupiah(bepRupiah)}/bln
                  {penjualanHarian > 0 && ` · ±${hariMenujuBep} hari`}
                </p>
              ) : (
                <p className="mt-1 font-body text-xs text-ledger">
                  Harga jual harus lebih tinggi dari biaya variabel.
                </p>
              )}

              <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">Margin / unit</dt>
                  <dd className="tabular-nums text-ink">{rupiah(marginKontribusi)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Biaya tetap</dt>
                  <dd className="tabular-nums text-ink">{rupiah(biayaTetap)}</dd>
                </div>
                {ringkasan.labaBersihBulanan !== 0 && penjualanHarian > 0 && marginKontribusi > 0 && (
                  <div className="flex justify-between font-semibold">
                    <dt className="text-muted">Laba bersih/bln</dt>
                    <dd className="tabular-nums text-forest">{rupiah(ringkasan.labaBersihBulanan)}</dd>
                  </div>
                )}
                {ringkasan.balikModalBulan > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Balik modal awal</dt>
                    <dd className="tabular-nums text-ink">± {ringkasan.balikModalBulan.toFixed(1)} bulan</dd>
                  </div>
                )}
              </dl>
            </div>

            <TombolUnduh elementId="ringkasan-bep" namaFile="Ringkasan-BEP-CuanKit" />

            <div className="flex flex-wrap gap-2 print:hidden">
              <Link
                href={hrefTarget({ nama: namaUsaha, hpp: biayaVariabel, harga: hargaJual, biayaTetap })}
                className="inline-flex h-10 items-center rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
              >
                Tentukan Target Cuan
              </Link>
              <Link
                href={hrefSimulasi({ nama: namaUsaha, hpp: biayaVariabel, harga: hargaJual, biayaTetap, modalAwal, penjualan: penjualanHarian }, "bep")}
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Simulasikan
              </Link>
            </div>

            <TombolSimpanUsaha
              key={namaUsaha ?? "baru"}
              namaAwal={namaUsaha ?? "Usaha dari BEP"}
              buatEntri={(nama) =>
                buatEntriUsaha({
                  nama,
                  hpp: biayaVariabel,
                  harga: hargaJual,
                  penjualan: penjualanHarian,
                  biayaTetap: biayaTetap > 0 ? biayaTetap : undefined,
                  modalAwal: modalAwal > 0 ? modalAwal : undefined,
                })
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
