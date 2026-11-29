"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bacaRingkasanHPP } from "@/lib/simulasi";
import { simpanJSON } from "@/lib/storage";
import { formatRupiah as rupiah } from "@/lib/hitung";
import ToolPageHeader from "./ToolPageHeader";
import {
  USAHA_SAYA_KEY,
  bacaUsahaSaya,
  buatEntriUsaha,
  hrefBEP,
  hrefHPP,
  hrefSimulasi,
  hrefTarget,
  simpanUsahaSaya,
  type UsahaTersimpan,
} from "@/lib/usahaSaya";

const linkAksi =
  "inline-flex h-9 items-center rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest";

export default function UsahaSaya() {
  const [usaha, setUsaha] = useState<UsahaTersimpan[]>([]);
  const [namaUsaha, setNamaUsaha] = useState("");
  const [nama, setNama] = useState("");
  const [modalAwal, setModalAwal] = useState(2000000);
  const [biayaTetap, setBiayaTetap] = useState(0);
  const [hpp, setHpp] = useState(9000);
  const [hargaJual, setHargaJual] = useState(15000);
  const [targetPenjualan, setTargetPenjualan] = useState(20);
  const [targetLaba, setTargetLaba] = useState(3000000);
  const [status, setStatus] = useState<{ ok: boolean; pesan: string } | null>(null);

  useEffect(() => {
    setUsaha(bacaUsahaSaya());
    const ringkasan = bacaRingkasanHPP();
    if (ringkasan) {
      setNama(ringkasan.nama);
      setHpp(Math.round(ringkasan.hppVariabel ?? ringkasan.hpp));
      setHargaJual(Math.round(ringkasan.hargaJual));
    }
  }, []);

  function simpan() {
    if (!nama.trim()) {
      setStatus({ ok: false, pesan: "Isi nama produk terlebih dahulu." });
      return;
    }
    const hasil = simpanUsahaSaya(
      buatEntriUsaha({
        nama: nama.trim(),
        namaUsaha: namaUsaha.trim() || "Usaha saya",
        hpp,
        harga: hargaJual,
        penjualan: targetPenjualan,
        modalAwal,
        biayaTetap,
        targetLaba,
      })
    );
    setUsaha(bacaUsahaSaya());
    if (hasil === "gagal") {
      setStatus({ ok: false, pesan: "Gagal menyimpan di penyimpanan lokal browser." });
      return;
    }
    setStatus({
      ok: true,
      pesan: hasil === "baru" ? "Usaha tersimpan." : "Data produk diperbarui.",
    });
    setNama("");
    setNamaUsaha("");
  }

  function hapus(index: number) {
    const berikutnya = usaha.filter((_, i) => i !== index);
    setUsaha(berikutnya);
    simpanJSON(USAHA_SAYA_KEY, berikutnya);
  }

  const kolom: { label: string; value: number; set: (n: number) => void }[] = [
    { label: "Modal awal (Rp)", value: modalAwal, set: setModalAwal },
    { label: "Biaya tetap / bulan (Rp)", value: biayaTetap, set: setBiayaTetap },
    { label: "HPP / unit (Rp)", value: hpp, set: setHpp },
    { label: "Harga jual / unit (Rp)", value: hargaJual, set: setHargaJual },
    { label: "Target jual / hari", value: targetPenjualan, set: setTargetPenjualan },
    { label: "Target laba / bulan (Rp)", value: targetLaba, set: setTargetLaba },
  ];

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ToolPageHeader title="Usaha Saya" backHref="/alat" />

        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6">
            <div>
              <label htmlFor="usaha-1" className="block font-body text-xs font-semibold text-ink">
                Nama usaha
              </label>
              <input
                id="usaha-1"
                value={namaUsaha}
                onChange={(e) => setNamaUsaha(e.target.value)}
                placeholder="Contoh: Kedai Berkah"
                className="mt-1.5 app-input"
              />
            </div>

            <div>
              <label htmlFor="usaha-2" className="block font-body text-xs font-semibold text-ink">
                Nama produk
              </label>
              <input
                id="usaha-2"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ayam Geprek"
                className="mt-1.5 app-input"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {kolom.map((k, i) => (
                <div key={k.label}>
                  <label
                    htmlFor={`usaha-kolom-${i}`}
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    {k.label}
                  </label>
                  <input
                    id={`usaha-kolom-${i}`}
                    type="number"
                    min={0}
                    value={k.value === 0 ? "" : k.value}
                    placeholder="0"
                    onChange={(e) => k.set(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 app-input-mono"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={simpan}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-forest px-4 font-body text-sm font-semibold text-white transition hover:bg-forest-light"
            >
              Simpan Usaha
            </button>

            {status && (
              <p role="status" className={`font-body text-xs font-medium ${status.ok ? "text-forest" : "text-ledger"}`}>
                {status.pesan}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {usaha.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/20 bg-surface p-8 text-center font-body text-xs text-muted">
                <p>Belum ada usaha tersimpan di perangkat ini.</p>
                <div className="mt-3 flex justify-center gap-3">
                  <Link href="/analisis-usaha" className="font-semibold text-forest underline">
                    Analisis Usaha
                  </Link>
                  <Link href="/template-usaha" className="font-semibold text-forest underline">
                    Template Usaha
                  </Link>
                </div>
              </div>
            ) : (
              usaha.map((item, index) => {
                const angka = {
                  nama: item.nama,
                  hpp: item.hpp,
                  harga: item.hargaJual,
                  biayaTetap: item.biayaTetap,
                  modalAwal: item.modalAwal,
                  penjualan: item.targetPenjualan,
                };
                return (
                  <div
                    key={`${item.nama}-${index}`}
                    className="rounded-2xl border border-ink/10 bg-surface p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-body text-xs text-muted">{item.namaUsaha || "Usaha saya"}</p>
                        <h2 className="font-display text-lg font-bold text-ink">{item.nama}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => hapus(index)}
                        className="font-body text-xs font-semibold text-ledger hover:underline"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs text-muted sm:grid-cols-3">
                      <span>
                        Modal awal
                        <br />
                        <b className="tabular-nums text-ink">{rupiah(item.modalAwal ?? 0)}</b>
                      </span>
                      <span>
                        HPP
                        <br />
                        <b className="tabular-nums text-ink">{rupiah(item.hpp)}</b>
                      </span>
                      <span>
                        Harga jual
                        <br />
                        <b className="tabular-nums text-ink">{rupiah(item.hargaJual)}</b>
                      </span>
                      <span>
                        Laba / unit
                        <br />
                        <b className="tabular-nums text-forest">{rupiah(item.hargaJual - item.hpp)}</b>
                      </span>
                      <span>
                        Target jual
                        <br />
                        <b className="tabular-nums text-ink">{item.targetPenjualan}/hari</b>
                      </span>
                      <span>
                        Balik modal
                        <br />
                        <b className="tabular-nums text-ink">{item.bep > 0 ? `${item.bep} unit` : "-"}</b>
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={hrefSimulasi(angka, "usaha-saya", item.jenis)} className={linkAksi}>
                        Simulasi
                      </Link>
                      <Link href={hrefHPP(item)} className={linkAksi}>
                        HPP
                      </Link>
                      <Link href={hrefBEP(angka)} className={linkAksi}>
                        BEP
                      </Link>
                      <Link href={hrefTarget(angka)} className={linkAksi}>
                        Target
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
