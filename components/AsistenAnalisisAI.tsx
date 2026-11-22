"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Boxes,
  CheckCircle2,
  Coins,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import AuthAkunPanel from "@/components/AuthAkunPanel";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import TombolUnduh from "@/components/TombolUnduh";
import {
  bacaTransaksiLokalKas,
  type CashTransactionRecord,
} from "@/lib/bukuKas";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { angkaNonNegatif, formatRupiah } from "@/lib/hitung";
import { type InvoiceRecord } from "@/lib/nota";
import { cekAksesFitur, tanggalHariIniISO } from "@/lib/paket";
import { bacaStokLokal, type InventoryItemRecord } from "@/lib/stok";
import { bacaUtangLokal, type DebtRecord } from "@/lib/utangPiutang";
import {
  kumpulkanRingkasanDataUsaha,
  type HasilAnalisisAI,
  type RingkasanDataUsahaInput,
} from "@/lib/analisisAI";

export default function AsistenAnalisisAI() {
  const { user, profile, authReady } = useFirebaseAuth();

  // Sumber data nyata dari Firestore atau Lokal (Tamu)
  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [invCloud, setInvCloud] = useState<InvoiceRecord[]>([]);
  const [stokCloud, setStokCloud] = useState<InventoryItemRecord[]>([]);
  const [debtCloud, setDebtCloud] = useState<DebtRecord[]>([]);

  const [txLokal, setTxLokal] = useState<CashTransactionRecord[]>([]);
  const [stokLokal, setStokLokal] = useState<InventoryItemRecord[]>([]);
  const [debtLokal, setDebtLokal] = useState<DebtRecord[]>([]);

  // Mode input cepat manual jika data catatan masih kosong atau ingin simulasi angka nyata sendiri
  const [modeManual, setModeManual] = useState(false);
  const [manualNamaUsaha, setManualNamaUsaha] = useState("");
  const [manualPemasukan, setManualPemasukan] = useState(0);
  const [manualPengeluaran, setManualPengeluaran] = useState(0);
  const [manualProdukNama, setManualProdukNama] = useState("");
  const [manualProdukModal, setManualProdukModal] = useState(0);
  const [manualProdukJual, setManualProdukJual] = useState(0);

  // State Analisis AI
  const [pertanyaan, setPertanyaan] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [errorAI, setErrorAI] = useState<string | null>(null);
  const [hasil, setHasil] = useState<HasilAnalisisAI | null>(null);

  useEffect(() => {
    setTxLokal(bacaTransaksiLokalKas());
    setStokLokal(bacaStokLokal().items);
    setDebtLokal(bacaUtangLokal().debts);
  }, []);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setTxCloud([]);
      setInvCloud([]);
      setStokCloud([]);
      setDebtCloud([]);
      return;
    }

    const unsubTx = onSnapshot(
      query(
        collection(db, "transactions"),
        where("ownerId", "==", user.uid),
        limit(300)
      ),
      (snap) => {
        setTxCloud(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CashTransactionRecord, "id">),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "transactions")
    );

    const unsubInv = onSnapshot(
      query(
        collection(db, "invoices"),
        where("ownerId", "==", user.uid),
        limit(120)
      ),
      (snap) => {
        setInvCloud(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InvoiceRecord, "id">),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "invoices")
    );

    const unsubStok = onSnapshot(
      query(
        collection(db, "inventory"),
        where("ownerId", "==", user.uid),
        limit(200)
      ),
      (snap) => {
        setStokCloud(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InventoryItemRecord, "id">),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "inventory")
    );

    const unsubDebts = onSnapshot(
      query(
        collection(db, "debts"),
        where("ownerId", "==", user.uid),
        limit(200)
      ),
      (snap) => {
        setDebtCloud(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DebtRecord, "id">),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "debts")
    );

    return () => {
      unsubTx();
      unsubInv();
      unsubStok();
      unsubDebts();
    };
  }, [authReady, user]);

  const ringkasanOtomatis = useMemo(() => {
    const txAktif = user ? txCloud : txLokal;
    const invAktif = user ? invCloud : [];
    const stokAktif = user ? stokCloud : stokLokal;
    const debtAktif = user ? debtCloud : debtLokal;

    return kumpulkanRingkasanDataUsaha({
      namaUsaha: profile?.businessName || user?.displayName || "Usaha UMKM",
      transactions: txAktif,
      invoices: invAktif,
      inventory: stokAktif,
      debts: debtAktif,
      catatanTambahan: pertanyaan,
    });
  }, [
    profile,
    user,
    txCloud,
    txLokal,
    invCloud,
    stokCloud,
    stokLokal,
    debtCloud,
    debtLokal,
    pertanyaan,
  ]);

  const adaDataTercatat =
    ringkasanOtomatis.totalPemasukan > 0 ||
    ringkasanOtomatis.totalPengeluaran > 0 ||
    ringkasanOtomatis.produkUnggulan.length > 0 ||
    ringkasanOtomatis.totalPiutangAktif > 0 ||
    ringkasanOtomatis.totalUtangAktif > 0 ||
    ringkasanOtomatis.nilaiModalStok > 0;

  const plan = profile?.plan ?? "gratis";
  const aksesPenuhPro = cekAksesFitur(plan, "asisten_ai");

  async function jalankanAnalisis(pertanyaanOverride?: string) {
    setErrorAI(null);
    const catatan = (pertanyaanOverride ?? pertanyaan).trim();

    let payload: RingkasanDataUsahaInput;
    if (modeManual) {
      const produk =
        manualProdukNama.trim() && (manualProdukJual > 0 || manualProdukModal > 0)
          ? [
              {
                nama: manualProdukNama.trim(),
                terjualQty: 0,
                omzet: 0,
                hargaModal: manualProdukModal,
                hargaJual: manualProdukJual,
                marginPersen:
                  manualProdukJual > 0
                    ? Math.round(
                        ((manualProdukJual - manualProdukModal) /
                          manualProdukJual) *
                          1000
                      ) / 10
                    : 0,
              },
            ]
          : [];

      payload = {
        namaUsaha: manualNamaUsaha.trim() || "Usaha UMKM",
        periodeLabel: "Ringkasan Manual Pemilik",
        totalPemasukan: manualPemasukan,
        totalPengeluaran: manualPengeluaran,
        saldoBersih: manualPemasukan - manualPengeluaran,
        jumlahTransaksi: 0,
        kategoriPemasukanTerbesar: [],
        kategoriPengeluaranTerbesar: [],
        produkUnggulan: produk,
        totalPiutangAktif: 0,
        totalUtangAktif: 0,
        jumlahStokMenipis: 0,
        nilaiModalStok: 0,
        catatanTambahan: catatan,
      };
    } else {
      payload = {
        ...ringkasanOtomatis,
        catatanTambahan: catatan,
      };
    }

    setLoadingAI(true);
    try {
      const res = await fetch("/api/ai/analisis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        hasil?: HasilAnalisisAI;
        error?: string;
      };
      if (!res.ok || !json.hasil) {
        throw new Error(
          json.error || "Gagal memproses analisis usaha. Silakan coba lagi."
        );
      }
      setHasil(json.hasil);
    } catch (err) {
      setErrorAI(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menganalisis data."
      );
    } finally {
      setLoadingAI(false);
    }
  }

  return (
    <div className="space-y-8">
      <AuthAkunPanel ringkas />

      {/* Ringkasan Sumber Data Nyata */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6 shadow-card">
        <div className="flex flex-col justify-between gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
              Ringkasan Data Usaha Anda
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-ink">
              {modeManual
                ? "Mode Input Angka Cepat"
                : "Terhubung ke Catatan CuanKit Anda"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModeManual((v) => !v)}
            className="self-start rounded-xl border border-ink/15 bg-paper px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            {modeManual
              ? "Gunakan Data Otomatis (Buku Kas & Stok)"
              : "Isi Angka Usaha Secara Manual"}
          </button>
        </div>

        {!modeManual ? (
          <>
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Pemasukan (Buku Kas)</span>
                  <Wallet className="h-4 w-4 text-forest" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-forest">
                  {formatRupiah(ringkasanOtomatis.totalPemasukan)}
                </p>
              </div>

              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Pengeluaran (Buku Kas)</span>
                  <Coins className="h-4 w-4 text-ledger" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-ledger">
                  {formatRupiah(ringkasanOtomatis.totalPengeluaran)}
                </p>
              </div>

              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Produk &amp; Nota Terdeteksi</span>
                  <TrendingUp className="h-4 w-4 text-ink" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-ink">
                  {ringkasanOtomatis.produkUnggulan.length}{" "}
                  <span className="font-body text-xs font-normal text-muted">
                    produk
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Modal Stok / Tagihan</span>
                  <Boxes className="h-4 w-4 text-brass" />
                </div>
                <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-ink">
                  {formatRupiah(ringkasanOtomatis.nilaiModalStok)}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted">
                  Piutang {formatRupiah(ringkasanOtomatis.totalPiutangAktif)} ·
                  Utang {formatRupiah(ringkasanOtomatis.totalUtangAktif)}
                </p>
              </div>
            </div>

            {!adaDataTercatat && (
              <div className="mt-4 rounded-xl border border-brass/30 bg-brass-soft px-4 py-3 text-xs text-ink">
                <p className="font-semibold">
                  Belum ada catatan transaksi, stok, atau nota yang tersimpan.
                </p>
                <p className="mt-1 text-muted">
                  Untuk mendapatkan analisis yang akurat, catat transaksi di{" "}
                  <Link href="/buku-kas" className="font-semibold text-forest underline">
                    Buku Kas Harian
                  </Link>{" "}
                  atau{" "}
                  <Link href="/stok" className="font-semibold text-forest underline">
                    Manajemen Stok
                  </Link>
                  , atau klik tombol{" "}
                  <button
                    type="button"
                    onClick={() => setModeManual(true)}
                    className="font-semibold text-forest underline"
                  >
                    Isi Angka Usaha Secara Manual
                  </button>{" "}
                  di atas.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="ai-manual-nama"
                className="block font-body text-xs font-semibold text-ink"
              >
                Nama Usaha
              </label>
              <input
                id="ai-manual-nama"
                type="text"
                maxLength={120}
                value={manualNamaUsaha}
                onChange={(e) => setManualNamaUsaha(e.target.value)}
                placeholder="Misal: Warung Ayam Bakar"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-masuk"
                className="block font-body text-xs font-semibold text-ink"
              >
                Total Pemasukan / Omzet (Rp)
              </label>
              <input
                id="ai-manual-masuk"
                type="number"
                min={0}
                value={manualPemasukan || ""}
                onChange={(e) =>
                  setManualPemasukan(angkaNonNegatif(e.target.value))
                }
                placeholder="12000000"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-keluar"
                className="block font-body text-xs font-semibold text-ink"
              >
                Total Biaya &amp; Pengeluaran (Rp)
              </label>
              <input
                id="ai-manual-keluar"
                type="number"
                min={0}
                value={manualPengeluaran || ""}
                onChange={(e) =>
                  setManualPengeluaran(angkaNonNegatif(e.target.value))
                }
                placeholder="8500000"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-produk"
                className="block font-body text-xs font-semibold text-ink"
              >
                Produk Andalan (opsional)
              </label>
              <input
                id="ai-manual-produk"
                type="text"
                maxLength={80}
                value={manualProdukNama}
                onChange={(e) => setManualProdukNama(e.target.value)}
                placeholder="Paket Ayam Bakar Madu"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-modal"
                className="block font-body text-xs font-semibold text-ink"
              >
                Modal per Unit (Rp)
              </label>
              <input
                id="ai-manual-modal"
                type="number"
                min={0}
                value={manualProdukModal || ""}
                onChange={(e) =>
                  setManualProdukModal(angkaNonNegatif(e.target.value))
                }
                placeholder="12000"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-jual"
                className="block font-body text-xs font-semibold text-ink"
              >
                Harga Jual per Unit (Rp)
              </label>
              <input
                id="ai-manual-jual"
                type="number"
                min={0}
                value={manualProdukJual || ""}
                onChange={(e) =>
                  setManualProdukJual(angkaNonNegatif(e.target.value))
                }
                placeholder="22000"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Fokus Pertanyaan & Tombol Jalankan Analisis */}
        <div className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="ai-pertanyaan-fokus"
              className="block font-body text-xs font-semibold text-ink"
            >
              Pertanyaan atau Fokus Khusus (opsional)
            </label>
            <input
              id="ai-pertanyaan-fokus"
              type="text"
              maxLength={400}
              value={pertanyaan}
              onChange={(e) => setPertanyaan(e.target.value)}
              placeholder="Misal: Biaya apa yang paling perlu dihemat bulan depan?"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={loadingAI}
            onClick={() => void jalankanAnalisis()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 font-body text-sm font-semibold text-white shadow-sm transition hover:bg-forest-light disabled:opacity-50"
          >
            {loadingAI ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Menganalisis Data...</span>
              </>
            ) : (
              <>
                <Bot className="h-4 w-4" />
                <span>Analisis Usaha Saya</span>
              </>
            )}
          </button>
        </div>

        {errorAI && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-ledger/25 bg-ledger/5 px-4 py-3 font-body text-xs text-ledger"
          >
            {errorAI}
          </div>
        )}
      </div>

      {/* Hasil Laporan Sederhana Asisten AI */}
      {hasil && (
        <div className="space-y-5">
          <div
            id="laporan-analisis-ai"
            className="space-y-6 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-7 shadow-card"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
                  Laporan Asisten Analisis Usaha
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                  {modeManual
                    ? manualNamaUsaha.trim() || "Usaha UMKM"
                    : ringkasanOtomatis.namaUsaha}
                </h2>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 self-start rounded-xl px-3.5 py-2 font-mono text-xs font-semibold ${
                  hasil.kesehatanKeuangan === "sehat"
                    ? "border border-forest/25 bg-forest-soft text-forest"
                    : hasil.kesehatanKeuangan === "kritis"
                    ? "border border-ledger/30 bg-ledger/5 text-ledger"
                    : "border border-brass/35 bg-brass-soft text-ink"
                }`}
              >
                {hasil.kesehatanKeuangan === "sehat" ? (
                  <CheckCircle2 className="h-4 w-4 text-forest" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-brass" />
                )}
                <span>
                  {hasil.kesehatanKeuangan === "sehat"
                    ? "Keuangan Sehat"
                    : hasil.kesehatanKeuangan === "kritis"
                    ? "Perlu Penanganan Segera"
                    : "Perlu Perhatian"}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-forest/20 bg-forest-soft/50 p-4">
              <p className="font-body text-sm leading-relaxed text-ink">
                {hasil.ringkasanEksekutif}
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <h3 className="font-display text-base font-semibold text-ink">
                  Arus Kas &amp; Tagihan
                </h3>
                <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                  {hasil.analisisArusKas}
                </p>
              </div>

              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <h3 className="font-display text-base font-semibold text-ink">
                  Produk Paling Untung
                </h3>
                <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                  {hasil.analisisProdukTeruntung}
                </p>
              </div>

              <div className="rounded-xl border border-ink/10 bg-paper/70 p-4">
                <h3 className="font-display text-base font-semibold text-ink">
                  Evaluasi Biaya Usaha
                </h3>
                <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                  {hasil.analisisBiayaUsaha}
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-brass" />
                <h3 className="font-display text-lg font-semibold text-ink">
                  Langkah Perbaikan yang Disarankan
                </h3>
              </div>

              <div className="mt-3 space-y-3">
                {hasil.rekomendasiAksi.map((rek, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-ink/10 bg-paper/60 p-4"
                  >
                    <p className="font-display text-sm font-semibold text-ink">
                      {idx + 1}. {rek.judul}
                    </p>
                    <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                      {rek.langkah}
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] font-medium text-forest">
                      Dampak: {rek.dampak}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pertanyaan Lanjutan & Unduh Laporan */}
          {hasil.pertanyaanLanjutanSaran?.length > 0 && (
            <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card print:hidden">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                Tanyakan Lebih Lanjut
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {hasil.pertanyaanLanjutanSaran.map((saran) => (
                  <button
                    key={saran}
                    type="button"
                    disabled={loadingAI}
                    onClick={() => {
                      setPertanyaan(saran);
                      void jalankanAnalisis(saran);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3.5 py-2 text-left font-body text-xs font-medium text-ink transition hover:border-forest hover:bg-forest-soft hover:text-forest disabled:opacity-50"
                  >
                    <Send className="h-3 w-3 shrink-0 text-forest" />
                    <span>{saran}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card print:hidden">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
              Simpan Laporan Analisis AI
            </p>
            <TombolUnduh
              elementId="laporan-analisis-ai"
              namaFile={`Analisis-Usaha-AI-${tanggalHariIniISO()}`}
            />
          </div>
        </div>
      )}

      {!aksesPenuhPro && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-brass/30 bg-brass-soft px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-ink">
            <Sparkles className="h-4 w-4 shrink-0 text-brass" />
            <span>
              Saat ini Anda menggunakan pratinjau evaluasi Asisten AI. Di{" "}
              <strong>CuanKit Pro</strong>, laporan AI mingguan, tren margin
              produk, dan ekspor lanjutan terbuka penuh.
            </span>
          </div>
          <Link
            href="/paket"
            className="inline-flex shrink-0 items-center gap-1 font-body text-xs font-semibold text-forest underline"
          >
            <span>Lihat Paket Pro</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
