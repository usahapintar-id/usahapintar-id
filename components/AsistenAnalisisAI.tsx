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
  CheckCircle2,
  Crown,
  Loader2,
  Send,
  SlidersHorizontal,
  XCircle,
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

type PesanPercakapan = {
  id: string;
  peran: "user" | "assistant";
  teks: string;
  hasil?: HasilAnalisisAI;
  isError?: boolean;
};

const PROMPT_CEPAT = [
  "Cek kesehatan arus kas usaha saya saat ini",
  "Produk mana yang paling menguntungkan?",
  "Biaya apa yang paling perlu dihemat?",
];

export default function AsistenAnalisisAI() {
  const { user, profile, authReady } = useFirebaseAuth();

  // Status koneksi nyata server Gemini API
  const [aiStatus, setAiStatus] = useState<"checking" | "ready" | "error">(
    "checking"
  );
  const [aiStatusReason, setAiStatusReason] = useState<string>("");

  // Sumber data nyata dari Firestore atau Lokal (Tamu)
  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [invCloud, setInvCloud] = useState<InvoiceRecord[]>([]);
  const [stokCloud, setStokCloud] = useState<InventoryItemRecord[]>([]);
  const [debtCloud, setDebtCloud] = useState<DebtRecord[]>([]);

  const [txLokal, setTxLokal] = useState<CashTransactionRecord[]>([]);
  const [stokLokal, setStokLokal] = useState<InventoryItemRecord[]>([]);
  const [debtLokal, setDebtLokal] = useState<DebtRecord[]>([]);

  // Mode input cepat manual
  const [modeManual, setModeManual] = useState(false);
  const [manualNamaUsaha, setManualNamaUsaha] = useState("");
  const [manualPemasukan, setManualPemasukan] = useState(0);
  const [manualPengeluaran, setManualPengeluaran] = useState(0);
  const [manualProdukNama, setManualProdukNama] = useState("");
  const [manualProdukModal, setManualProdukModal] = useState(0);
  const [manualProdukJual, setManualProdukJual] = useState(0);

  // State percakapan AI
  const [pertanyaan, setPertanyaan] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [percakapan, setPercakapan] = useState<PesanPercakapan[]>([]);

  useEffect(() => {
    setTxLokal(bacaTransaksiLokalKas());
    setStokLokal(bacaStokLokal().items);
    setDebtLokal(bacaUtangLokal().debts);
  }, []);

  useEffect(() => {
    let aktif = true;
    async function cekKoneksiAI() {
      try {
        const res = await fetch("/api/ai/analisis", { cache: "no-store" });
        const json = (await res.json()) as {
          available?: boolean;
          reason?: string;
        };
        if (!aktif) return;
        if (res.ok && json.available) {
          setAiStatus("ready");
          setAiStatusReason("");
        } else {
          setAiStatus("error");
          setAiStatusReason(
            json.reason ||
              "Layanan Gemini AI belum aktif. Periksa pengaturan GEMINI_API_KEY di server."
          );
        }
      } catch {
        if (!aktif) return;
        setAiStatus("error");
        setAiStatusReason(
          "Tidak dapat memeriksa status layanan AI saat ini."
        );
      }
    }
    void cekKoneksiAI();
    return () => {
      aktif = false;
    };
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
    const catatan = (
      pertanyaanOverride ??
      (pertanyaan.trim() || "Analisis kondisi keuangan dan saran usaha saya")
    ).trim();

    const userMsg: PesanPercakapan = {
      id: `u-${Date.now()}`,
      peran: "user",
      teks: catatan,
    };
    setPercakapan((prev) => [...prev, userMsg]);
    if (!pertanyaanOverride) setPertanyaan("");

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
        if (res.status === 403 || res.status === 503) {
          setAiStatus("error");
          if (json.error) setAiStatusReason(json.error);
        }
        throw new Error(
          json.error || "Gagal memproses analisis usaha. Silakan coba lagi."
        );
      }

      setAiStatus("ready");
      setAiStatusReason("");
      setPercakapan((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          peran: "assistant",
          teks: json.hasil!.ringkasanEksekutif,
          hasil: json.hasil,
        },
      ]);
    } catch (err) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menganalisis data.";
      setPercakapan((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          peran: "assistant",
          teks: errorMsg,
          isError: true,
        },
      ]);
    } finally {
      setLoadingAI(false);
    }
  }

  function handleSubmitChat(e: React.FormEvent) {
    e.preventDefault();
    if (loadingAI) return;
    void jalankanAnalisis();
  }

  return (
    <div className="space-y-5">
      <AuthAkunPanel ringkas />

      {/* Ringkasan Konteks Data + Status Layanan AI Jujur */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {aiStatus === "checking" ? (
              <span className="inline-flex items-center gap-1.5 font-body font-medium text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Memeriksa layanan Gemini AI...</span>
              </span>
            ) : aiStatus === "ready" ? (
              <span className="inline-flex items-center gap-1.5 font-body font-semibold text-forest">
                <CheckCircle2 className="h-4 w-4" />
                <span>Gemini AI aktif</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-body font-semibold text-ledger">
                <XCircle className="h-4 w-4" />
                <span>Layanan AI belum aktif</span>
              </span>
            )}
            <span className="text-muted">·</span>
            <span className="font-mono text-[11px] tabular-nums text-muted">
              Kas: {formatRupiah(ringkasanOtomatis.totalPemasukan)} masuk /{" "}
              {formatRupiah(ringkasanOtomatis.totalPengeluaran)} keluar
            </span>
          </div>

          <button
            type="button"
            onClick={() => setModeManual((v) => !v)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{modeManual ? "Pakai Data Otomatis" : "Input Manual"}</span>
          </button>
        </div>

        {aiStatus === "error" && aiStatusReason && (
          <div
            role="status"
            className="mt-3 rounded-xl border border-ledger/20 bg-ledger/5 px-3.5 py-2.5 font-body text-xs leading-relaxed text-ledger"
          >
            {aiStatusReason}
          </div>
        )}

        {!modeManual && !adaDataTercatat && (
          <div className="mt-3 rounded-xl border border-brass/30 bg-brass-soft px-3.5 py-2.5 font-body text-xs text-ink">
            Belum ada catatan kas atau stok. Catat dulu di{" "}
            <Link href="/buku-kas" className="font-semibold text-forest underline">
              Buku Kas
            </Link>{" "}
            atau klik{" "}
            <button
              type="button"
              onClick={() => setModeManual(true)}
              className="font-semibold text-forest underline"
            >
              Input Manual
            </button>
            .
          </div>
        )}

        {modeManual && (
          <div className="mt-4 grid gap-3 border-t border-ink/10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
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
                placeholder="Warung Ayam Bakar"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-masuk"
                className="block font-body text-xs font-semibold text-ink"
              >
                Total Pemasukan (Rp)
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
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-keluar"
                className="block font-body text-xs font-semibold text-ink"
              >
                Total Pengeluaran (Rp)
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
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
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
                placeholder="Ayam Bakar Madu"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-modal"
                className="block font-body text-xs font-semibold text-ink"
              >
                Modal / Unit (Rp)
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
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ai-manual-jual"
                className="block font-body text-xs font-semibold text-ink"
              >
                Harga Jual / Unit (Rp)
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
                className="mt-1 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Ruang Percakapan Asisten AI */}
      <div className="flex flex-col rounded-2xl border border-ink/10 bg-surface shadow-card">
        <div className="min-h-[260px] space-y-4 p-4 sm:p-6">
          {percakapan.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-soft text-forest">
                <Bot className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-display text-lg font-semibold text-ink">
                Asisten Analisis Usaha
              </h2>
              <p className="mt-1 max-w-md font-body text-xs leading-relaxed text-muted">
                Tanyakan kondisi arus kas, produk paling untung, atau pos biaya
                yang perlu diperbaiki berdasarkan data usaha Anda.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {PROMPT_CEPAT.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loadingAI}
                    onClick={() => void jalankanAnalisis(prompt)}
                    className="min-h-[40px] rounded-xl border border-ink/15 bg-paper px-3.5 py-2 text-left font-body text-xs font-medium text-ink transition hover:border-forest hover:bg-forest-soft hover:text-forest disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            percakapan.map((msg, idx) => {
              if (msg.peran === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-forest px-4 py-2.5 font-body text-sm text-white sm:max-w-[75%]">
                      {msg.teks}
                    </div>
                  </div>
                );
              }

              if (msg.isError || !msg.hasil) {
                return (
                  <div key={msg.id} className="flex justify-start">
                    <div
                      role="alert"
                      className="max-w-[90%] rounded-2xl rounded-bl-sm border border-ledger/25 bg-ledger/5 px-4 py-3 font-body text-xs leading-relaxed text-ledger"
                    >
                      {msg.teks}
                    </div>
                  </div>
                );
              }

              const hasil = msg.hasil;
              const isTerakhir = idx === percakapan.length - 1;
              const reportId = `laporan-ai-${msg.id}`;

              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="w-full space-y-4 rounded-2xl rounded-bl-sm border border-ink/10 bg-paper/70 p-4 sm:p-5">
                    <div id={reportId} className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Bot className="h-4 w-4 text-forest" />
                          <span className="font-body text-xs font-semibold text-ink">
                            Ringkasan Analisis
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 font-mono text-xs font-semibold ${
                            hasil.kesehatanKeuangan === "sehat"
                              ? "text-forest"
                              : hasil.kesehatanKeuangan === "kritis"
                              ? "text-ledger"
                              : "text-brass"
                          }`}
                        >
                          {hasil.kesehatanKeuangan === "sehat" ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {hasil.kesehatanKeuangan === "sehat"
                              ? "Keuangan Sehat"
                              : hasil.kesehatanKeuangan === "kritis"
                              ? "Perlu Penanganan Segera"
                              : "Perlu Perhatian"}
                          </span>
                        </span>
                      </div>

                      <p className="font-body text-sm leading-relaxed text-ink">
                        {hasil.ringkasanEksekutif}
                      </p>

                      <div className="grid gap-3 md:grid-cols-3">
                        <div className="rounded-xl bg-surface p-3.5">
                          <p className="font-body text-xs font-semibold text-ink">
                            Arus Kas &amp; Tagihan
                          </p>
                          <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                            {hasil.analisisArusKas}
                          </p>
                        </div>

                        <div className="rounded-xl bg-surface p-3.5">
                          <p className="font-body text-xs font-semibold text-ink">
                            Produk Teruntung
                          </p>
                          <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                            {hasil.analisisProdukTeruntung}
                          </p>
                        </div>

                        <div className="rounded-xl bg-surface p-3.5">
                          <p className="font-body text-xs font-semibold text-ink">
                            Evaluasi Biaya
                          </p>
                          <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                            {hasil.analisisBiayaUsaha}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="font-body text-xs font-semibold text-ink">
                          Langkah Perbaikan
                        </p>
                        <ol className="mt-2 space-y-2">
                          {hasil.rekomendasiAksi.map((rek, i) => (
                            <li
                              key={i}
                              className="rounded-xl bg-surface px-3.5 py-2.5"
                            >
                              <p className="font-body text-xs font-semibold text-ink">
                                {i + 1}. {rek.judul}
                              </p>
                              <p className="mt-0.5 font-body text-xs text-muted">
                                {rek.langkah}
                              </p>
                              <p className="mt-1 font-mono text-[11px] font-medium text-forest">
                                Dampak: {rek.dampak}
                              </p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {isTerakhir && hasil.pertanyaanLanjutanSaran?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1 print:hidden">
                        {hasil.pertanyaanLanjutanSaran.map((saran) => (
                          <button
                            key={saran}
                            type="button"
                            disabled={loadingAI}
                            onClick={() => void jalankanAnalisis(saran)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3 py-1.5 text-left font-body text-xs font-medium text-ink transition hover:border-forest hover:text-forest disabled:opacity-50"
                          >
                            <Send className="h-3 w-3 shrink-0 text-forest" />
                            <span>{saran}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {isTerakhir && (
                      <TombolUnduh
                        elementId={reportId}
                        namaFile={`Analisis-Usaha-AI-${tanggalHariIniISO()}`}
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loadingAI && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-ink/10 bg-paper px-4 py-3 font-body text-xs text-muted">
                <Loader2 className="h-4 w-4 animate-spin text-forest" />
                <span>Menganalisis data usaha Anda...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Chat Sederhana di Bawah */}
        <form
          onSubmit={handleSubmitChat}
          className="flex items-center gap-2 border-t border-ink/10 p-3 sm:p-4"
        >
          <label htmlFor="ai-pertanyaan-fokus" className="sr-only">
            Tanyakan kondisi usaha Anda
          </label>
          <input
            id="ai-pertanyaan-fokus"
            type="text"
            maxLength={400}
            value={pertanyaan}
            onChange={(e) => setPertanyaan(e.target.value)}
            placeholder="Tanyakan kondisi usaha Anda..."
            className="h-11 min-w-0 flex-1 rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
          />
          <button
            type="submit"
            disabled={loadingAI}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-forest px-4 font-body text-sm font-semibold text-white transition hover:bg-forest-light disabled:opacity-50"
          >
            {loadingAI ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </div>

      {!aksesPenuhPro && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-brass/30 bg-brass-soft px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-ink">
            <Crown className="h-4 w-4 shrink-0 text-brass" />
            <span>
              Laporan mingguan &amp; tren margin lanjutan tersedia di{" "}
              <strong>CuanKit Pro</strong>.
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
