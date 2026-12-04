"use client";

import { useEffect, useMemo, useState } from "react";
import { jenisUsahaList, type JenisUsaha } from "@/lib/presets";
import { getUsahaById } from "@/lib/databaseUsaha";
import { RINGKASAN_HPP_KEY } from "@/lib/simulasi";
import { bacaJSON, simpanJSON } from "@/lib/storage";
import { formatRupiah as rupiah, angkaNonNegatif } from "@/lib/hitung";
import Link from "next/link";
import RekomendasiAlat from "./RekomendasiAlat";
import TombolUnduh from "./TombolUnduh";

type Bahan = {
  id: string;
  nama: string;
  jumlah: number;
  harga: number;
};

type DataTersimpan = {
  jenisUsahaId: string;
  bahan: Bahan[];
  tenagaKerja: number;
  overhead: number;
  jumlahProduksi: number;
  margin: number;
};

const STORAGE_KEY = "cuankit_hpp_data";

function newId() {
  return Math.random().toString(36).slice(2, 9);
}

function bahanFromPreset(preset: JenisUsaha): Bahan[] {
  return preset.contohBahan.map((c) => ({ id: newId(), ...c }));
}

export default function HPPCalculator() {
  const [jenisUsahaId, setJenisUsahaId] = useState<string>("kuliner");
  const jenisUsaha =
    jenisUsahaList.find((j) => j.id === jenisUsahaId) ?? jenisUsahaList[0];

  const [bahan, setBahan] = useState<Bahan[]>(() =>
    bahanFromPreset(jenisUsaha)
  );
  const [tenagaKerja, setTenagaKerja] = useState<number>(jenisUsaha.tenagaKerja);
  const [overhead, setOverhead] = useState<number>(jenisUsaha.overhead);
  const [jumlahProduksi, setJumlahProduksi] = useState<number>(
    jenisUsaha.jumlahProduksi
  );
  const [margin, setMargin] = useState<number>(40);
  const [sudahMuatData, setSudahMuatData] = useState(false);

  // Muat data tersimpan (kalau ada) saat komponen pertama kali dibuka
  useEffect(() => {
    try {
      const parsed = bacaJSON<DataTersimpan | null>(STORAGE_KEY, null);
      if (parsed) {
        if (parsed.jenisUsahaId) setJenisUsahaId(parsed.jenisUsahaId);
        if (Array.isArray(parsed.bahan)) setBahan(parsed.bahan);
        if (parsed.tenagaKerja !== undefined) setTenagaKerja(parsed.tenagaKerja);
        if (parsed.overhead !== undefined) setOverhead(parsed.overhead);
        if (parsed.jumlahProduksi !== undefined)
          setJumlahProduksi(parsed.jumlahProduksi);
        if (parsed.margin !== undefined) setMargin(parsed.margin);
      }
      const usahaId = new URLSearchParams(window.location.search).get("usaha");
      const usaha = getUsahaById(usahaId);
      if (usaha) {
        setJenisUsahaId("kuliner");
        setBahan(usaha.bahan.map((bahan, index) => ({ ...bahan, id: `${usaha.id}-${index}` })));
        setTenagaKerja(usaha.tenagaKerja);
        setOverhead(usaha.overhead);
        setJumlahProduksi(usaha.jumlahProduksi);
        setMargin(usaha.hpp > 0 ? Math.round(((usaha.hargaJual - usaha.hpp) / usaha.hpp) * 100) : 40);
      } else {
        const jenisParam = new URLSearchParams(window.location.search).get("jenis");
        if (jenisParam && jenisUsahaList.some((preset) => preset.id === jenisParam)) {
          const preset = jenisUsahaList.find((item) => item.id === jenisParam);
          if (preset) {
            setJenisUsahaId(preset.id);
            setBahan(bahanFromPreset(preset));
            setTenagaKerja(preset.tenagaKerja);
            setOverhead(preset.overhead);
            setJumlahProduksi(preset.jumlahProduksi);
          }
        }
      }
    } catch (e) {
      console.error("Gagal memuat data tersimpan", e);
    }
    setSudahMuatData(true);
  }, []);

  // Simpan otomatis setiap ada perubahan (setelah data awal selesai dimuat)
  useEffect(() => {
    if (!sudahMuatData) return;
    const data: DataTersimpan = {
      jenisUsahaId,
      bahan,
      tenagaKerja,
      overhead,
      jumlahProduksi,
      margin,
    };
    simpanJSON(STORAGE_KEY, data);
  }, [jenisUsahaId, bahan, tenagaKerja, overhead, jumlahProduksi, margin, sudahMuatData]);

  function pilihJenisUsaha(id: string) {
    const preset = jenisUsahaList.find((j) => j.id === id);
    if (!preset) return;
    setJenisUsahaId(id);
    setBahan(bahanFromPreset(preset));
    setTenagaKerja(preset.tenagaKerja);
    setOverhead(preset.overhead);
    setJumlahProduksi(preset.jumlahProduksi);
  }

  const totalBahan = useMemo(
    () => bahan.reduce((sum, b) => sum + b.jumlah * b.harga, 0),
    [bahan]
  );

  const totalModal = totalBahan + tenagaKerja + overhead;
  const hppPerUnit = jumlahProduksi > 0 ? totalModal / jumlahProduksi : 0;
  // HPP tanpa overhead: dikirim ke BEP, Target Cuan, dan Simulasi. Overhead di sana
  // dimasukkan sebagai biaya tetap bulanan, supaya tidak terhitung dua kali.
  const hppVariabelPerUnit = jumlahProduksi > 0 ? (totalBahan + tenagaKerja) / jumlahProduksi : 0;
  // Rumus markup: harga jual = HPP + (HPP x margin%)
  const hargaJual = hppPerUnit * (1 + margin / 100);
  const hargaJualDibulatkan = Math.ceil(hargaJual / 100) * 100;
  const untungPerUnit = hargaJualDibulatkan - hppPerUnit;
  const totalUntung = untungPerUnit * jumlahProduksi;
  const marginNyata = hargaJualDibulatkan > 0 ? (untungPerUnit / hargaJualDibulatkan) * 100 : 0;
  const hargaMinimum = Math.ceil((hppPerUnit * 1.2) / 100) * 100;
  const hargaAman = Math.ceil((hppPerUnit * 1.5) / 100) * 100;
  // Catatan: HPP di halaman ini sudah termasuk overhead (cocok untuk menentukan harga jual).
  // BEP bulanan ada di Kalkulator BEP, yang memakai HPP tanpa overhead + biaya tetap.
  const statusHarga = marginNyata >= 25 ? "Harga jual cukup sehat." : marginNyata > 0 ? "Harga jual masih menghasilkan untung, tetapi ruang amannya tipis." : "Harga jual belum menutup HPP.";

  // Hanya disimpan saat pengguna lanjut ke alat lain, supaya membuka halaman ini
  // tidak menimpa angka di BEP, Target Cuan, dan Usaha Saya dengan nilai default.
  function simpanRingkasan() {
    simpanJSON(RINGKASAN_HPP_KEY, {
      nama: jenisUsaha.label,
      hpp: hppPerUnit,
      hppVariabel: hppVariabelPerUnit,
      hargaJual: hargaJualDibulatkan,
      labaPerUnit: untungPerUnit,
      biayaProduksi: totalModal,
      jenisUsahaId,
    });
  }

  function updateBahan(id: string, field: keyof Bahan, value: string) {
    setBahan((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              [field]: field === "nama" ? value : angkaNonNegatif(value),
            }
          : b
      )
    );
  }

  function tambahBahan() {
    setBahan((prev) => [...prev, { id: newId(), nama: "", jumlah: 1, harga: 0 }]);
  }

  function hapusBahan(id: string) {
    setBahan((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <section id="kalkulator" className="px-4 pb-10 pt-2 sm:px-6 sm:pb-12">
      <div className="mx-auto max-w-6xl">
        {/* Pilihan jenis usaha */}
        <div className="flex flex-wrap gap-2">
          {jenisUsahaList.map((j) => (
            <button
              key={j.id}
              type="button"
              onClick={() => pilihJenisUsaha(j.id)}
              className={`min-h-[40px] rounded-xl border px-3.5 py-2 font-body text-xs font-semibold transition ${
                jenisUsahaId === j.id
                  ? "border-forest bg-forest text-white"
                  : "border-ink/15 bg-surface text-muted hover:border-forest/40 hover:text-ink"
              }`}
            >
              {j.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          {/* Kolom Input */}
          <div className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6 print:hidden">
            <h2 className="font-body text-sm font-semibold text-ink">
              1. {jenisUsaha.bahanLabel}
            </h2>

            <div className="mt-3 space-y-2.5">
              <div className="hidden grid-cols-[1fr_80px_120px_36px] gap-2 px-1 font-body text-xs text-muted sm:grid">
                <span>Nama bahan</span>
                <span>Jumlah</span>
                <span>Harga satuan</span>
                <span />
              </div>

              {bahan.map((b) => (
                <div
                  key={b.id}
                  className="grid grid-cols-2 gap-2 border-b border-ink/10 pb-3 sm:grid-cols-[1fr_80px_120px_36px] sm:items-center sm:border-none sm:pb-0"
                >
                  <input
                    type="text"
                    value={b.nama}
                    onChange={(e) => updateBahan(b.id, "nama", e.target.value)}
                    placeholder="Nama bahan"
                    className="col-span-2 rounded-xl border border-ink/15 bg-paper px-3 py-2 font-body text-sm text-ink focus:border-forest focus:bg-surface focus:outline-none sm:col-span-1"
                  />
                  <input
                    type="number"
                    min={0}
                    value={b.jumlah === 0 ? "" : b.jumlah}
                    onChange={(e) => updateBahan(b.id, "jumlah", e.target.value)}
                    onFocus={(e) => e.target.select()}
                    aria-label="Jumlah"
                    placeholder="0"
                    className="rounded-xl border border-ink/15 bg-paper px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-forest focus:bg-surface focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={b.harga === 0 ? "" : b.harga}
                    onChange={(e) => updateBahan(b.id, "harga", e.target.value)}
                    onFocus={(e) => e.target.select()}
                    aria-label="Harga satuan"
                    placeholder="0"
                    className="rounded-xl border border-ink/15 bg-paper px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-forest focus:bg-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => hapusBahan(b.id)}
                    aria-label={`Hapus ${b.nama || "bahan"}`}
                    className="flex h-9 w-9 justify-self-end items-center justify-center rounded-xl border border-ledger/20 text-sm font-semibold text-ledger transition hover:bg-ledger/10 sm:justify-self-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={tambahBahan}
              className="mt-4 inline-flex h-10 items-center rounded-xl border border-forest/30 bg-forest-soft/60 px-4 font-body text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
            >
              + Tambah bahan
            </button>

            <div className="mt-6 grid gap-4 border-t border-ink/10 pt-5 sm:grid-cols-2">
              <div className="space-y-3">
                <h2 className="font-body text-sm font-semibold text-ink">
                  2. Biaya Lain
                </h2>
                <div>
                  <label htmlFor="hpp-1" className="block font-body text-xs font-medium text-muted">
                    Tenaga kerja (per produksi)
                  </label>
                  <input
                    id="hpp-1"
                    type="number"
                    min={0}
                    value={tenagaKerja === 0 ? "" : tenagaKerja}
                    placeholder="0"
                    onChange={(e) => setTenagaKerja(angkaNonNegatif(e.target.value))}
                    onFocus={(e) => e.target.select()}
                    className="mt-1.5 app-input-mono"
                  />
                </div>
                <div>
                  <label htmlFor="hpp-2" className="block font-body text-xs font-medium text-muted">
                    {jenisUsaha.overheadLabel}
                  </label>
                  <input
                    id="hpp-2"
                    type="number"
                    min={0}
                    value={overhead === 0 ? "" : overhead}
                    placeholder="0"
                    onChange={(e) => setOverhead(angkaNonNegatif(e.target.value))}
                    onFocus={(e) => e.target.select()}
                    className="mt-1.5 app-input-mono"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="font-body text-sm font-semibold text-ink">
                  3. Produksi &amp; Margin
                </h2>
                <div>
                  <label htmlFor="hpp-3" className="block font-body text-xs font-medium text-muted">
                    Jumlah hasil ({jenisUsaha.satuanUnit})
                  </label>
                  <input
                    id="hpp-3"
                    type="number"
                    min={1}
                    value={jumlahProduksi}
                    onChange={(e) =>
                      setJumlahProduksi(Math.max(1, angkaNonNegatif(e.target.value) || 1))
                    }
                    onFocus={(e) => e.target.select()}
                    className="mt-1.5 app-input-mono"
                  />
                </div>
                <div>
                  <label
                    htmlFor="hpp-4"
                    className="flex items-center justify-between font-body text-xs font-medium text-muted"
                  >
                    <span>Markup</span>
                    <span className="font-mono font-semibold text-forest tabular-nums">
                      {margin}%
                    </span>
                  </label>
                  <input
                    id="hpp-4"
                    type="range"
                    min={0}
                    max={400}
                    value={Math.min(400, margin)}
                    onChange={(e) => setMargin(angkaNonNegatif(e.target.value))}
                    className="mt-2.5 w-full accent-forest"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[25, 50, 100, 150, 200].map((nilai) => (
                      <button
                        key={nilai}
                        type="button"
                        onClick={() => setMargin(nilai)}
                        className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold transition ${
                          margin === nilai
                            ? "border-forest bg-forest text-white"
                            : "border-ink/10 bg-paper text-muted hover:border-forest/40 hover:text-ink"
                        }`}
                      >
                        {nilai}%
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 font-body text-[11px] text-muted">
                    Margin setara {((margin / (100 + margin)) * 100).toFixed(1)}% dari harga jual
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Hasil */}
          <div className="space-y-4">
            <div
              id="ringkasan-hpp"
              className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                <span className="font-body text-sm font-semibold text-ink">
                  Hasil Perhitungan
                </span>
                <span className="font-body text-xs text-muted">
                  {jenisUsaha.label}
                </span>
              </div>

              <div className="mt-4">
                <p className="font-body text-xs text-muted">
                  Harga jual disarankan / {jenisUsaha.satuanUnit}
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-forest">
                  {rupiah(hargaJualDibulatkan)}
                </p>
                <p className="mt-1 font-body text-xs text-muted">{statusHarga}</p>
              </div>

              <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">Total bahan baku</dt>
                  <dd className="tabular-nums text-ink">{rupiah(totalBahan)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Tenaga kerja + overhead</dt>
                  <dd className="tabular-nums text-ink">{rupiah(tenagaKerja + overhead)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt className="text-ink">Total modal produksi</dt>
                  <dd className="tabular-nums text-ink">{rupiah(totalModal)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt className="text-forest">HPP / {jenisUsaha.satuanUnit}</dt>
                  <dd className="tabular-nums text-forest">{rupiah(hppPerUnit)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Untung / {jenisUsaha.satuanUnit}</dt>
                  <dd className="tabular-nums text-ink">{rupiah(untungPerUnit)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Total untung ({jumlahProduksi} {jenisUsaha.satuanUnit})</dt>
                  <dd className="tabular-nums text-forest">{rupiah(totalUntung)}</dd>
                </div>
              </dl>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-ink/10 pt-4 font-mono text-xs">
                <div>
                  <p className="text-[11px] text-muted">Minimum</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-ink">{rupiah(hargaMinimum)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted">Aman</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-forest">{rupiah(hargaAman)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted">Margin</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-ink">{marginNyata.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <TombolUnduh elementId="ringkasan-hpp" namaFile="Ringkasan-HPP-CuanKit" />

            <div className="flex flex-wrap gap-2 print:hidden">
              <Link
                onClick={simpanRingkasan}
                href={`/kalkulator-bep?hpp=${Math.round(hppVariabelPerUnit)}&harga=${hargaJualDibulatkan}`}
                className="inline-flex h-10 items-center rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
              >
                Lanjut ke BEP
              </Link>
              <Link
                onClick={simpanRingkasan}
                href={`/target-cuan?hpp=${Math.round(hppVariabelPerUnit)}&harga=${hargaJualDibulatkan}`}
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Target Cuan
              </Link>
              <Link
                onClick={simpanRingkasan}
                href={`/simulasi?hpp=${Math.round(hppVariabelPerUnit)}&harga=${hargaJualDibulatkan}`}
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Simulasi
              </Link>
              <Link
                onClick={simpanRingkasan}
                href="/usaha-saya"
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                Simpan Usaha
              </Link>
            </div>
          </div>
        </div>

        <RekomendasiAlat jenisUsahaId={jenisUsahaId} />
      </div>
    </section>
  );
}
