"use client";

import { useState } from "react";
import Link from "next/link";
import { formatRupiah as rupiah, hitungRingkasan } from "@/lib/hitung";
import TombolSimpanUsaha from "./TombolSimpanUsaha";
import ToolPageHeader from "./ToolPageHeader";
import { buatEntriUsaha } from "@/lib/usahaSaya";
import type { StateAwalSimulasi } from "@/lib/simulasiAwal";

type Scenario = {
  label: string;
  hpp: number;
  harga: number;
  units: number;
};

function InputAngka({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  const id = "sim-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div>
      <label htmlFor={id} className="block font-body text-xs font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        value={value === 0 ? "" : value}
        placeholder="0"
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="mt-1.5 app-input-mono"
      />
    </div>
  );
}

const bulatSatuDesimal = (n: number) => Math.round(n * 10) / 10;

export default function SimulasiUsaha({ awal }: { awal: StateAwalSimulasi }) {
  const [modalAwal, setModalAwal] = useState(awal.modalAwal);
  const [biayaTetap, setBiayaTetap] = useState(awal.biayaTetap);
  const [hpp, setHpp] = useState(awal.hpp);
  const [harga, setHarga] = useState(awal.harga);
  const [penjualan, setPenjualan] = useState(awal.penjualan);
  const [scenario, setScenario] = useState("bahan20");

  const dasar = hitungRingkasan({ modalAwal, biayaTetap, hpp, harga, penjualanHarian: penjualan });

  const scenarios: Record<string, Scenario> = {
    bahan10: { label: "Harga bahan naik 10%", hpp: hpp * 1.1, harga, units: penjualan },
    bahan20: { label: "Harga bahan naik 20%", hpp: hpp * 1.2, harga, units: penjualan },
    hargaTurun: { label: "Harga jual turun 10%", hpp, harga: harga * 0.9, units: penjualan },
    hargaNaik: { label: "Harga jual naik 10%", hpp, harga: harga * 1.1, units: penjualan },
    jualTurun: { label: "Penjualan turun 20%", hpp, harga, units: bulatSatuDesimal(penjualan * 0.8) },
    jualNaik: { label: "Penjualan naik 20%", hpp, harga, units: bulatSatuDesimal(penjualan * 1.2) },
  };
  const hasil = scenarios[scenario];
  const skenario = hitungRingkasan({
    modalAwal,
    biayaTetap,
    hpp: hasil.hpp,
    harga: hasil.harga,
    penjualanHarian: hasil.units,
  });
  const labaHarianSkenario = skenario.labaPerUnit * hasil.units;
  const hargaAgarUntungTetap = Math.ceil((hasil.hpp + dasar.labaPerUnit) / 100) * 100;
  const unitAgarLabaSama =
    skenario.labaPerUnit > 0 ? Math.ceil((dasar.labaPerUnit * penjualan) / skenario.labaPerUnit) : 0;

  let saran: string;
  if (scenario.startsWith("bahan") && skenario.labaPerUnit < dasar.labaPerUnit) {
    saran = `Naikkan harga jual ke sekitar ${rupiah(hargaAgarUntungTetap)} agar laba per produk tetap terjaga.`;
  } else if (scenario === "hargaTurun") {
    saran =
      skenario.labaPerUnit > 0
        ? `Perlu menjual sekitar ${unitAgarLabaSama} produk/hari agar laba harian tetap sama.`
        : "Harga ini membuat produk rugi. Jangan turunkan harga sebanyak ini.";
  } else if (scenario === "jualTurun") {
    saran = "Prioritaskan produk dengan margin terbaik dan evaluasi biaya tetap bulanan.";
  } else {
    saran = "Bandingkan laba bulanan dengan target usaha sebelum menetapkan perubahan.";
  }

  const hrefHPP = awal.usahaId
    ? !awal.catatan
      ? `/kalkulator-hpp?usaha=${encodeURIComponent(awal.usahaId)}#kalkulator`
      : `/kalkulator-hpp?jenis=${encodeURIComponent(awal.kategoriId)}#kalkulator`
    : "/kalkulator-hpp#kalkulator";

  const tampilBEP = (v: number) => (v > 0 ? `${v} unit/bln` : "-");

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ToolPageHeader
          title={awal.namaUsaha ? `Simulasi ${awal.namaUsaha}` : "Simulasi Usaha"}
          backHref="/alat"
        />

        {awal.catatan && (
          <div className="mb-4 rounded-xl border border-brass/30 bg-brass-soft px-4 py-2.5 font-body text-xs text-ink" role="note">
            {awal.catatan}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-4">
          {[
            ["Modal awal", rupiah(modalAwal)],
            ["HPP / produk", rupiah(hpp)],
            ["Harga jual", rupiah(harga)],
            ["Laba / produk", rupiah(dasar.labaPerUnit)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-ink/10 bg-surface p-4">
              <p className="font-body text-xs text-muted">{label}</p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
            <InputAngka label="Modal awal (Rp)" value={modalAwal} onChange={setModalAwal} />
            <InputAngka label="Biaya tetap / bulan (Rp)" value={biayaTetap} onChange={setBiayaTetap} />
            <div className="grid gap-4 sm:grid-cols-2">
              <InputAngka label="HPP / produk (Rp)" value={hpp} onChange={setHpp} />
              <InputAngka label="Harga jual / produk (Rp)" value={harga} onChange={setHarga} />
            </div>
            <InputAngka label="Penjualan saat ini / hari" value={penjualan} onChange={setPenjualan} />
            <div>
              <label className="block font-body text-xs font-semibold text-ink" htmlFor="scenario">
                Uji skenario perubahan
              </label>
              <select
                id="scenario"
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                className="mt-1.5 app-input"
              >
                {Object.entries(scenarios).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
              <div className="border-b border-ink/10 pb-3">
                <p className="font-body text-xs text-muted">Laba bersih bulanan (Skenario)</p>
                <p
                  className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                    skenario.labaBersihBulanan >= 0 ? "text-forest" : "text-ledger"
                  }`}
                >
                  {rupiah(skenario.labaBersihBulanan)}
                </p>
              </div>

              <dl className="mt-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">HPP</dt>
                  <dd className="tabular-nums text-ink">{rupiah(hpp)} → {rupiah(hasil.hpp)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Harga jual</dt>
                  <dd className="tabular-nums text-ink">{rupiah(harga)} → {rupiah(hasil.harga)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Untung / produk</dt>
                  <dd className="tabular-nums text-ink">{rupiah(dasar.labaPerUnit)} → {rupiah(skenario.labaPerUnit)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Margin</dt>
                  <dd className="tabular-nums text-ink">{dasar.marginPersen.toFixed(1)}% → {skenario.marginPersen.toFixed(1)}%</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">BEP</dt>
                  <dd className="tabular-nums text-ink">{tampilBEP(dasar.bepUnitBulanan)} → {tampilBEP(skenario.bepUnitBulanan)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Penjualan / hari</dt>
                  <dd className="tabular-nums text-ink">{penjualan} → {hasil.units}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Laba harian skenario</dt>
                  <dd className="tabular-nums text-forest">{rupiah(labaHarianSkenario)}</dd>
                </div>
                {skenario.balikModalBulan > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Balik modal</dt>
                    <dd className="tabular-nums text-ink">± {skenario.balikModalBulan.toFixed(1)} bln</dd>
                  </div>
                )}
              </dl>

              <p className="mt-4 border-t border-ink/10 pt-3 font-body text-xs text-muted">
                {saran}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={hrefHPP}
                className="inline-flex h-10 items-center rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
              >
                Hitung HPP Saya
              </Link>
              <Link
                href={`/kalkulator-bep?hpp=${Math.round(hpp)}&harga=${Math.round(harga)}&biayaTetap=${Math.round(biayaTetap)}&modalAwal=${Math.round(modalAwal)}&penjualan=${penjualan}`}
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Lihat BEP
              </Link>
              <Link
                href={`/target-cuan?hpp=${Math.round(hpp)}&harga=${Math.round(harga)}&biayaTetap=${Math.round(biayaTetap)}`}
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Target Cuan
              </Link>
            </div>

            <TombolSimpanUsaha
              key={awal.namaUsaha ?? "simulasi"}
              namaAwal={awal.namaUsaha ?? "Simulasi usaha"}
              buatEntri={(nama) =>
                buatEntriUsaha({
                  nama,
                  hpp,
                  harga,
                  penjualan,
                  modalAwal,
                  biayaTetap,
                  usahaId: awal.usahaId && !awal.catatan ? awal.usahaId : undefined,
                  jenis: awal.kategoriId,
                })
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
