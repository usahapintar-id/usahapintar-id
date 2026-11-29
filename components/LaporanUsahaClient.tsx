"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, limit, onSnapshot, query, where } from "firebase/firestore";
import { Bot, Download, Wallet } from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import GrafikBukuKas from "@/components/GrafikBukuKas";
import {
  bacaTransaksiLokalKas,
  buatDataGrafikKas,
  eksporCSVBukuKas,
  filterTransaksiByPeriode,
  hitungRingkasanKas,
  type CashTransactionRecord,
  type PeriodeLaporanKas,
} from "@/lib/bukuKas";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";
import { tanggalHariIniISO } from "@/lib/paket";
import { bacaStokLokal, type InventoryItemRecord } from "@/lib/stok";
import { bacaUtangLokal, type DebtRecord } from "@/lib/utangPiutang";

export default function LaporanUsahaClient() {
  const { user, authReady } = useFirebaseAuth();
  const [periode, setPeriode] = useState<PeriodeLaporanKas>("bulanan");
  const [tanggalAcuan, setTanggalAcuan] = useState<string>(tanggalHariIniISO);

  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [stokCloud, setStokCloud] = useState<InventoryItemRecord[]>([]);
  const [debtCloud, setDebtCloud] = useState<DebtRecord[]>([]);

  const [txLokal, setTxLokal] = useState<CashTransactionRecord[]>([]);
  const [stokLokal, setStokLokal] = useState<InventoryItemRecord[]>([]);
  const [debtLokal, setDebtLokal] = useState<DebtRecord[]>([]);

  useEffect(() => {
    setTxLokal(bacaTransaksiLokalKas());
    setStokLokal(bacaStokLokal().items);
    setDebtLokal(bacaUtangLokal().debts);
  }, []);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setTxCloud([]);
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

    const unsubDebt = onSnapshot(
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
      unsubStok();
      unsubDebt();
    };
  }, [authReady, user]);

  const txAktif = user ? txCloud : txLokal;
  const stokAktif = user ? stokCloud : stokLokal;
  const debtAktif = user ? debtCloud : debtLokal;

  const txTerfilter = useMemo(
    () => filterTransaksiByPeriode(txAktif, periode, tanggalAcuan),
    [txAktif, periode, tanggalAcuan]
  );

  const ringkasan = useMemo(
    () => hitungRingkasanKas(txTerfilter),
    [txTerfilter]
  );

  const titikGrafik = useMemo(
    () => buatDataGrafikKas(txAktif, periode, tanggalAcuan),
    [txAktif, periode, tanggalAcuan]
  );

  const totalPiutang = useMemo(
    () =>
      debtAktif
        .filter((d) => d.type === "piutang" && d.status !== "lunas")
        .reduce((s, d) => s + (Number(d.remainingAmount) || 0), 0),
    [debtAktif]
  );

  const totalUtang = useMemo(
    () =>
      debtAktif
        .filter((d) => d.type === "utang" && d.status !== "lunas")
        .reduce((s, d) => s + (Number(d.remainingAmount) || 0), 0),
    [debtAktif]
  );

  const nilaiModalStok = useMemo(
    () =>
      stokAktif.reduce(
        (s, it) => s + (Number(it.stock) || 0) * (Number(it.costPrice) || 0),
        0
      ),
    [stokAktif]
  );

  return (
    <div className="space-y-6">
      {/* Kontrol Periode & Ekspor */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-surface p-4">
        <div className="flex items-center gap-1 rounded-xl bg-paper p-1">
          {(
            [
              { id: "harian", label: "Harian" },
              { id: "mingguan", label: "Mingguan" },
              { id: "bulanan", label: "Bulanan" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriode(p.id)}
              className={`min-h-[36px] rounded-lg px-3 font-body text-xs font-semibold transition ${
                periode === p.id
                  ? "bg-surface text-forest shadow-card"
                  : "text-muted hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="laporan-tanggal" className="sr-only">
            Tanggal acuan
          </label>
          <input
            id="laporan-tanggal"
            type="date"
            value={tanggalAcuan}
            onChange={(e) => setTanggalAcuan(e.target.value)}
            className="h-10 rounded-xl border border-ink/15 bg-paper px-3 font-mono text-xs text-ink focus:border-forest focus:outline-none"
          />

          <button
            type="button"
            disabled={txTerfilter.length === 0}
            onClick={() =>
              eksporCSVBukuKas(
                txTerfilter,
                `Laporan-CuanKit-${periode}-${tanggalAcuan}`
              )
            }
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Kas Periode */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-surface p-4">
          <p className="font-body text-xs text-muted">Pemasukan</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-forest">
            {formatRupiah(ringkasan.totalMasuk)}
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-surface p-4">
          <p className="font-body text-xs text-muted">Pengeluaran</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-ledger">
            {formatRupiah(ringkasan.totalKeluar)}
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-surface p-4">
          <p className="font-body text-xs text-muted">Saldo Periode</p>
          <p
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              ringkasan.saldoBersih >= 0 ? "text-ink" : "text-ledger"
            }`}
          >
            {formatRupiah(ringkasan.saldoBersih)}
          </p>
        </div>
      </div>

      {/* Grafik Arus Kas */}
      <GrafikBukuKas
        data={titikGrafik}
        judul={`Periode ${periode === "harian" ? "Harian" : periode === "mingguan" ? "Mingguan" : "Bulanan"}`}
      />

      {/* Posisi Aset & Kewajiban */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/stok"
          className="rounded-2xl border border-ink/10 bg-surface p-4 transition hover:border-forest/30"
        >
          <p className="font-body text-xs text-muted">Nilai Modal Stok</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
            {formatRupiah(nilaiModalStok)}
          </p>
        </Link>
        <Link
          href="/utang-piutang"
          className="rounded-2xl border border-ink/10 bg-surface p-4 transition hover:border-forest/30"
        >
          <p className="font-body text-xs text-muted">Piutang Belum Lunas</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-forest">
            {formatRupiah(totalPiutang)}
          </p>
        </Link>
        <Link
          href="/utang-piutang"
          className="rounded-2xl border border-ink/10 bg-surface p-4 transition hover:border-forest/30"
        >
          <p className="font-body text-xs text-muted">Utang Belum Lunas</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ledger">
            {formatRupiah(totalUtang)}
          </p>
        </Link>
      </div>

      {/* Aksi Lanjutan */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/buku-kas"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
        >
          <Wallet className="h-4 w-4 text-forest" />
          <span>Kelola Buku Kas</span>
        </Link>
        <Link
          href="/asisten-ai"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
        >
          <Bot className="h-4 w-4" />
          <span>Analisis dengan Asisten AI</span>
        </Link>
      </div>
    </div>
  );
}
