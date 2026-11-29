"use client";

import { useState } from "react";
import TombolUnduh from "./TombolUnduh";
import ToolPageHeader from "./ToolPageHeader";
import { formatRupiah as rupiah, angkaNonNegatif } from "@/lib/hitung";

export default function KalkulatorGaji() {
  const [gajiPokok, setGajiPokok] = useState<number>(2500000);
  const [jamLembur, setJamLembur] = useState<number>(0);
  const [tarifLembur, setTarifLembur] = useState<number>(20000);
  const [potongan, setPotongan] = useState<number>(0);

  const totalLembur = jamLembur * tarifLembur;
  const gajiKotor = gajiPokok + totalLembur;
  const potonganMelebihi = potongan > gajiKotor;
  const gajiBersih = Math.max(0, gajiKotor - potongan);

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ToolPageHeader title="Kalkulator Gaji" backHref="/alat" />

        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
            <div>
              <label htmlFor="gaji-1" className="block font-body text-xs font-semibold text-ink">
                Gaji pokok per bulan (Rp)
              </label>
              <input
                id="gaji-1"
                type="number"
                min={0}
                value={gajiPokok}
                placeholder="2500000"
                onChange={(e) => setGajiPokok(angkaNonNegatif(e.target.value))}
                className="mt-1.5 app-input-mono"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="gaji-2" className="block font-body text-xs font-semibold text-ink">
                  Jam lembur
                </label>
                <input
                  id="gaji-2"
                  type="number"
                  min={0}
                  value={jamLembur}
                  placeholder="0"
                  onChange={(e) => setJamLembur(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>
              <div>
                <label htmlFor="gaji-3" className="block font-body text-xs font-semibold text-ink">
                  Tarif lembur / jam (Rp)
                </label>
                <input
                  id="gaji-3"
                  type="number"
                  min={0}
                  value={tarifLembur}
                  placeholder="20000"
                  onChange={(e) => setTarifLembur(angkaNonNegatif(e.target.value))}
                  className="mt-1.5 app-input-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="gaji-4" className="block font-body text-xs font-semibold text-ink">
                Potongan / kasbon (Rp)
              </label>
              <input
                id="gaji-4"
                type="number"
                min={0}
                value={potongan}
                placeholder="0"
                onChange={(e) => setPotongan(angkaNonNegatif(e.target.value))}
                className="mt-1.5 app-input-mono"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div
              id="ringkasan-gaji"
              className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6"
            >
              <p className="font-body text-xs text-muted">Gaji bersih diterima</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-forest">
                {rupiah(gajiBersih)}
              </p>
              {potonganMelebihi && (
                <p className="mt-1 font-body text-xs text-ledger" role="note">
                  Potongan melebihi gaji kotor.
                </p>
              )}

              <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">Gaji pokok</dt>
                  <dd className="tabular-nums text-ink">{rupiah(gajiPokok)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Total lembur</dt>
                  <dd className="tabular-nums text-ink">{rupiah(totalLembur)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt className="text-ink">Gaji kotor</dt>
                  <dd className="tabular-nums text-ink">{rupiah(gajiKotor)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Potongan</dt>
                  <dd className="tabular-nums text-ledger">- {rupiah(potongan)}</dd>
                </div>
              </dl>
            </div>

            <TombolUnduh elementId="ringkasan-gaji" namaFile="Ringkasan-Gaji-CuanKit" />
          </div>
        </div>
      </div>
    </section>
  );
}
