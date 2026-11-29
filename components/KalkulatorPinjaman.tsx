"use client";

import { useState } from "react";
import TombolUnduh from "./TombolUnduh";
import ToolPageHeader from "./ToolPageHeader";
import { hitungPinjaman, formatRupiah as rupiah, angkaNonNegatif, type MetodeBunga } from "@/lib/hitung";

export default function KalkulatorPinjaman() {
  const [pokok, setPokok] = useState<number>(20000000);
  const [bunga, setBunga] = useState<number>(6);
  const [tenor, setTenor] = useState<number>(24);
  const [metode, setMetode] = useState<MetodeBunga>("efektif");

  const { cicilan: cicilanPerBulan, totalBunga, totalBayar } = hitungPinjaman(
    pokok,
    bunga,
    tenor,
    metode
  );

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ToolPageHeader title="Simulasi Pinjaman / KUR" backHref="/alat" />

        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
            <div>
              <label htmlFor="pinjaman-1" className="block font-body text-xs font-semibold text-ink">
                Jumlah pinjaman (Rp)
              </label>
              <input
                id="pinjaman-1"
                type="number"
                min={0}
                value={pokok}
                placeholder="20000000"
                onChange={(e) => setPokok(angkaNonNegatif(e.target.value))}
                className="mt-1.5 app-input-mono"
              />
            </div>

            <div>
              <label
                htmlFor="pinjaman-2"
                className="flex items-center justify-between font-body text-xs font-semibold text-ink"
              >
                <span>Bunga per tahun</span>
                <span className="font-mono font-semibold text-forest tabular-nums">{bunga}%</span>
              </label>
              <input
                id="pinjaman-2"
                type="range"
                min={0}
                max={30}
                step={0.5}
                value={bunga}
                onChange={(e) => setBunga(angkaNonNegatif(e.target.value))}
                className="mt-2.5 w-full accent-forest"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pinjaman-3" className="block font-body text-xs font-semibold text-ink">
                  Tenor (bulan)
                </label>
                <input
                  id="pinjaman-3"
                  type="number"
                  min={1}
                  value={tenor}
                  placeholder="24"
                  onChange={(e) => setTenor(Math.max(1, angkaNonNegatif(e.target.value) || 1))}
                  className="mt-1.5 app-input-mono"
                />
              </div>

              <div>
                <label className="block font-body text-xs font-semibold text-ink" htmlFor="metode-bunga">
                  Metode bunga
                </label>
                <select
                  id="metode-bunga"
                  value={metode}
                  onChange={(e) => setMetode(e.target.value as MetodeBunga)}
                  className="mt-1.5 app-input"
                >
                  <option value="efektif">Efektif / Anuitas</option>
                  <option value="flat">Bunga Flat</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div
              id="ringkasan-pinjaman"
              className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6"
            >
              <p className="font-body text-xs text-muted">Estimasi cicilan per bulan</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-forest">
                {rupiah(cicilanPerBulan)}
              </p>
              <p className="mt-1 font-body text-xs text-muted">selama {tenor} bulan</p>

              <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">Pokok pinjaman</dt>
                  <dd className="tabular-nums text-ink">{rupiah(pokok)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Total bunga</dt>
                  <dd className="tabular-nums text-ink">{rupiah(totalBunga)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt className="text-ink">Total bayar</dt>
                  <dd className="tabular-nums text-forest">{rupiah(totalBayar)}</dd>
                </div>
              </dl>
            </div>

            <TombolUnduh elementId="ringkasan-pinjaman" namaFile="Ringkasan-Pinjaman-CuanKit" />
          </div>
        </div>
      </div>
    </section>
  );
}
