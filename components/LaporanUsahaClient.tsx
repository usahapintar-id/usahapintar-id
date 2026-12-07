"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, limit, onSnapshot, query, where } from "firebase/firestore";
import {
  Activity,
  Calculator,
  Compass,
  Crown,
  Download,
  Lock,
  Wallet,
} from "lucide-react";
import AuthAkunPanel from "@/components/AuthAkunPanel";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import GrafikBukuKas from "@/components/GrafikBukuKas";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";
import ProFeatureGate from "@/components/ProFeatureGate";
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
import { cekAksesFitur, tanggalHariIniISO } from "@/lib/paket";
import { bacaStokLokal, type InventoryItemRecord } from "@/lib/stok";
import { bacaUtangLokal, type DebtRecord } from "@/lib/utangPiutang";

interface EvaluasiKesehatanKas {
  statusLabel: "Belum Ada Data" | "Surplus Sehat" | "Margin Tipis" | "Defisit";
  statusWarna: string;
  rasioBiayaPersen: number | null;
  marginKasPersen: number | null;
  rekomendasi: string[];
}

function evaluasiKesehatanUsaha(params: {
  totalMasuk: number;
  totalKeluar: number;
  saldoBersih: number;
  totalPiutang: number;
  totalUtang: number;
  nilaiModalStok: number;
  jumlahTransaksi: number;
}): EvaluasiKesehatanKas {
  const {
    totalMasuk,
    totalKeluar,
    saldoBersih,
    totalPiutang,
    totalUtang,
    nilaiModalStok,
    jumlahTransaksi,
  } = params;

  if (jumlahTransaksi === 0 || (totalMasuk === 0 && totalKeluar === 0)) {
    return {
      statusLabel: "Belum Ada Data",
      statusWarna: "text-muted",
      rasioBiayaPersen: null,
      marginKasPersen: null,
      rekomendasi: [
        "Catat transaksi pemasukan dan pengeluaran harian pada periode ini agar rasio biaya dan margin kas dapat dihitung otomatis.",
      ],
    };
  }

  const rasioBiayaPersen =
    totalMasuk > 0 ? Math.round((totalKeluar / totalMasuk) * 1000) / 10 : null;
  const marginKasPersen =
    totalMasuk > 0 ? Math.round((saldoBersih / totalMasuk) * 1000) / 10 : null;

  let statusLabel: EvaluasiKesehatanKas["statusLabel"] = "Margin Tipis";
  let statusWarna = "text-ink";

  if (saldoBersih < 0 || (marginKasPersen !== null && marginKasPersen < 0)) {
    statusLabel = "Defisit";
    statusWarna = "text-ledger";
  } else if (marginKasPersen !== null && marginKasPersen >= 20) {
    statusLabel = "Surplus Sehat";
    statusWarna = "text-forest";
  }

  const rekomendasi: string[] = [];

  if (statusLabel === "Defisit") {
    rekomendasi.push(
      "Pengeluaran melebihi pemasukan pada periode ini. Tinjau ulang harga jual di Kalkulator HPP dan tahan belanja stok yang perputarannya lambat."
    );
  } else if (statusLabel === "Surplus Sehat") {
    rekomendasi.push(
      `Margin kas bersih terjaga di ${marginKasPersen}% (>= 20%). Pertimbangkan menyisihkan sebagian surplus untuk dana cadangan operasional atau stok barang laris.`
    );
  } else {
    rekomendasi.push(
      marginKasPersen !== null
        ? `Margin kas bersih saat ini ${marginKasPersen}% (di bawah target sehat 20%). Evaluasi pos pengeluaran terbesar atau naikkan margin jual produk utama.`
        : "Tercatat pengeluaran tanpa pemasukan pada periode ini. Pastikan seluruh penjualan harian ikut dicatat di Buku Kas."
    );
  }

  if (totalPiutang > totalUtang && totalPiutang > 0) {
    rekomendasi.push(
      `Terdapat piutang pelanggan sebesar ${formatRupiah(totalPiutang)} yang belum tertagih. Kirim pengingat jatuh tempo agar perputaran kas tetap lancar.`
    );
  } else if (totalUtang > saldoBersih && totalUtang > 0) {
    rekomendasi.push(
      `Kewajiban utang belum lunas (${formatRupiah(totalUtang)}) lebih besar daripada saldo kas periode ini. Prioritaskan pembayaran utang terdekat.`
    );
  }

  if (nilaiModalStok > 0 && totalMasuk > 0 && nilaiModalStok > totalMasuk * 1.5) {
    rekomendasi.push(
      "Modal yang tertahan di stok barang lebih dari 1,5x pemasukan periode ini. Fokus habiskan stok lama sebelum menambah varian baru."
    );
  }

  return {
    statusLabel,
    statusWarna,
    rasioBiayaPersen,
    marginKasPersen,
    rekomendasi,
  };
}

export default function LaporanUsahaClient() {
  const { user, activeBusiness, effectivePlan, authReady, profileLoading } =
    useFirebaseAuth();
  const isProActive = Boolean(
    authReady &&
      !profileLoading &&
      user &&
      user.emailVerified &&
      effectivePlan === "premium"
  );
  const [periode, setPeriode] = useState<PeriodeLaporanKas>("bulanan");
  const [tanggalAcuan, setTanggalAcuan] = useState<string>(tanggalHariIniISO);

  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [stokCloud, setStokCloud] = useState<InventoryItemRecord[]>([]);
  const [debtCloud, setDebtCloud] = useState<DebtRecord[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const [txLokal, setTxLokal] = useState<CashTransactionRecord[]>([]);
  const [stokLokal, setStokLokal] = useState<InventoryItemRecord[]>([]);
  const [debtLokal, setDebtLokal] = useState<DebtRecord[]>([]);

  useEffect(() => {
    setTxLokal(bacaTransaksiLokalKas());
    setStokLokal(bacaStokLokal().items);
    setDebtLokal(bacaUtangLokal().debts);
  }, []);

  useEffect(() => {
    if (!isProActive || !user || !activeBusiness?.id) {
      setTxCloud([]);
      setStokCloud([]);
      setDebtCloud([]);
      setLoadingCloud(false);
      return;
    }

    const activeBizId = activeBusiness.id;
    setLoadingCloud(true);
    let txLoaded = false;
    let stokLoaded = false;
    let debtLoaded = false;
    const cekSelesai = () => {
      if (txLoaded && stokLoaded && debtLoaded) {
        setLoadingCloud(false);
      }
    };

    const unsubTx = onSnapshot(
      query(
        collection(db, "transactions"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(300)
      ),
      (snap) => {
        const rows = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CashTransactionRecord, "id">),
          }))
          .filter((r) => r.businessId === activeBizId);
        rows.sort((a, b) => {
          const cmpDate = b.date.localeCompare(a.date);
          if (cmpDate !== 0) return cmpDate;
          return (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0);
        });
        setTxCloud(rows);
        txLoaded = true;
        cekSelesai();
      },
      (err) => {
        txLoaded = true;
        cekSelesai();
        handleFirestoreError(err, OperationType.LIST, "transactions");
      }
    );

    const unsubStok = onSnapshot(
      query(
        collection(db, "inventory"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(200)
      ),
      (snap) => {
        setStokCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<InventoryItemRecord, "id">),
            }))
            .filter((r) => r.businessId === activeBizId)
        );
        stokLoaded = true;
        cekSelesai();
      },
      (err) => {
        stokLoaded = true;
        cekSelesai();
        handleFirestoreError(err, OperationType.LIST, "inventory");
      }
    );

    const unsubDebt = onSnapshot(
      query(
        collection(db, "debts"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(200)
      ),
      (snap) => {
        setDebtCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<DebtRecord, "id">),
            }))
            .filter((r) => r.businessId === activeBizId)
        );
        debtLoaded = true;
        cekSelesai();
      },
      (err) => {
        debtLoaded = true;
        cekSelesai();
        handleFirestoreError(err, OperationType.LIST, "debts");
      }
    );

    return () => {
      unsubTx();
      unsubStok();
      unsubDebt();
    };
  }, [isProActive, user, activeBusiness?.id]);

  const isCloudReady = isProActive;
  const bolehEksporCSV = cekAksesFitur(effectivePlan, "ekspor_laporan_lanjutan");

  const txAktif = isCloudReady ? txCloud : txLokal;
  const stokAktif = isCloudReady ? stokCloud : stokLokal;
  const debtAktif = isCloudReady ? debtCloud : debtLokal;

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

  const evaluasi = useMemo(
    () =>
      evaluasiKesehatanUsaha({
        totalMasuk: ringkasan.totalMasuk,
        totalKeluar: ringkasan.totalKeluar,
        saldoBersih: ringkasan.saldoBersih,
        totalPiutang,
        totalUtang,
        nilaiModalStok,
        jumlahTransaksi: txTerfilter.length,
      }),
    [
      ringkasan.totalMasuk,
      ringkasan.totalKeluar,
      ringkasan.saldoBersih,
      totalPiutang,
      totalUtang,
      nilaiModalStok,
      txTerfilter.length,
    ]
  );

  if (!isProActive) {
    return (
      <ProFeatureGate
        icon="barChart"
        fiturNama="Laporan Keuangan & Fitur Lanjutan"
        fiturDeskripsi="Lihat grafik pemasukan vs pengeluaran, rasio biaya, margin kas bersih, nilai modal stok, evaluasi kesehatan usaha, dan ekspor CSV."
      />
    );
  }

  return (
    <div className="space-y-6">
      <AuthAkunPanel ringkas />

      <PemilihUsahaAktif variant="banner" />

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
                  ? "bg-surface text-forest-dark shadow-card"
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

          {bolehEksporCSV ? (
            <button
              type="button"
              disabled={txTerfilter.length === 0}
              onClick={() =>
                eksporCSVBukuKas(
                  txTerfilter,
                  `Laporan-${(activeBusiness?.name || "CuanKit").replace(/[^a-zA-Z0-9_-]+/g, "-")}-${periode}-${tanggalAcuan}`
                )
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest px-3.5 font-body text-xs font-semibold text-white transition hover:bg-forest-dark disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Ekspor CSV</span>
            </button>
          ) : (
            <Link
              href="/paket"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-forest/30 bg-forest-soft px-3.5 font-body text-xs font-semibold text-forest-dark transition hover:border-forest"
            >
              <Lock className="h-3.5 w-3.5 text-forest" />
              <span>Ekspor CSV (Pro)</span>
            </Link>
          )}
        </div>
      </div>

      {/* Ringkasan Kas Periode */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-surface p-4">
          <p className="font-body text-xs text-muted">Pemasukan</p>
          {loadingCloud ? (
            <div className="mt-2 h-7 w-28 animate-pulse rounded bg-paperDark" />
          ) : (
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-forest">
              {formatRupiah(ringkasan.totalMasuk)}
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-ink/10 bg-surface p-4">
          <p className="font-body text-xs text-muted">Pengeluaran</p>
          {loadingCloud ? (
            <div className="mt-2 h-7 w-28 animate-pulse rounded bg-paperDark" />
          ) : (
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-ledger">
              {formatRupiah(ringkasan.totalKeluar)}
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-ink/10 bg-surface p-4">
          <p className="font-body text-xs text-muted">Saldo Periode</p>
          {loadingCloud ? (
            <div className="mt-2 h-7 w-28 animate-pulse rounded bg-paperDark" />
          ) : (
            <p
              className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                ringkasan.saldoBersih >= 0 ? "text-ink" : "text-ledger"
              }`}
            >
              {formatRupiah(ringkasan.saldoBersih)}
            </p>
          )}
        </div>
      </div>

      {/* Analisis Kesehatan Usaha (Rumus & Logika) */}
      <section
        aria-label="Analisis Kesehatan Usaha"
        className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-forest" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Analisis Kesehatan Usaha
            </h2>
          </div>
          <span className={`font-mono text-xs font-bold ${evaluasi.statusWarna}`}>
            {evaluasi.statusLabel}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-paper p-3.5">
            <p className="font-body text-xs text-muted">Rasio Biaya / Pemasukan</p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
              {evaluasi.rasioBiayaPersen !== null
                ? `${evaluasi.rasioBiayaPersen}%`
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-paper p-3.5">
            <p className="font-body text-xs text-muted">Margin Kas Bersih</p>
            <p
              className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                evaluasi.marginKasPersen === null
                  ? "text-muted"
                  : evaluasi.marginKasPersen >= 0
                  ? "text-forest"
                  : "text-ledger"
              }`}
            >
              {evaluasi.marginKasPersen !== null
                ? `${evaluasi.marginKasPersen}%`
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-paper p-3.5">
            <p className="font-body text-xs text-muted">Posisi Piutang vs Utang</p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
              {formatRupiah(totalPiutang - totalUtang)}
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {evaluasi.rekomendasi.map((teks) => (
            <li
              key={teks}
              className="font-body text-xs leading-relaxed text-ink/90 sm:text-sm"
            >
              • {teks}
            </li>
          ))}
        </ul>
      </section>

      {/* Grafik Arus Kas */}
      <GrafikBukuKas
        data={titikGrafik}
        judul={`Periode ${
          periode === "harian"
            ? "Harian"
            : periode === "mingguan"
            ? "Mingguan"
            : "Bulanan"
        }`}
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
          href="/kalkulator-hpp#kalkulator"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
        >
          <Calculator className="h-4 w-4 text-forest" />
          <span>Hitung Ulang HPP</span>
        </Link>
        <Link
          href="/analisis-usaha"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-dark"
        >
          <Compass className="h-4 w-4" />
          <span>Analisis Kelayakan Usaha</span>
        </Link>
        <Link
          href="/paket"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
        >
          <Crown className="h-4 w-4" />
          <span>Backup Data &amp; Pro</span>
        </Link>
      </div>
    </div>
  );
}
