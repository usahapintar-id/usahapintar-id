"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, limit, onSnapshot, query, where } from "firebase/firestore";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  Calculator,
  Compass,
  Crown,
  FileSpreadsheet,
  HandCoins,
  Lock,
  LogIn,
  Plus,
  Receipt,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";
import UserAvatar from "@/components/UserAvatar";
import {
  formatTanggalPendekID,
  hitungRingkasanKas,
  type CashTransactionRecord,
} from "@/lib/bukuKas";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";
import { HARGA_PREMIUM_BULANAN, HARGA_PREMIUM_TAHUNAN } from "@/lib/paket";

const FITUR_UTAMA: {
  href: string;
  label: string;
  ringkas: string;
  tier: "gratis" | "pro";
  icon: LucideIcon;
}[] = [
  {
    href: "/kalkulator-hpp#kalkulator",
    label: "Hitung HPP",
    ringkas: "Modal & harga jual",
    tier: "gratis",
    icon: Calculator,
  },
  {
    href: "/buku-kas",
    label: "Buku Kas",
    ringkas: "Pemasukan & keluar",
    tier: "pro",
    icon: Wallet,
  },
  {
    href: "/generator-nota",
    label: "Buat Nota",
    ringkas: "Cetak & unduh PDF",
    tier: "gratis",
    icon: Receipt,
  },
  {
    href: "/analisis-usaha",
    label: "Analisis Usaha",
    ringkas: "Hitung kelayakan",
    tier: "gratis",
    icon: Compass,
  },
];

const MENU_TAMBAHAN: {
  href: string;
  label: string;
  tier: "gratis" | "pro";
  icon: LucideIcon;
}[] = [
  { href: "/stok", label: "Stok Barang", tier: "pro", icon: Boxes },
  { href: "/utang-piutang", label: "Utang Piutang", tier: "pro", icon: HandCoins },
  { href: "/katalog", label: "Katalog Digital", tier: "pro", icon: Store },
  { href: "/laporan", label: "Laporan Keuangan", tier: "pro", icon: BarChart3 },
];

export default function BerandaDashboard() {
  const {
    user,
    profile,
    activeBusiness,
    effectivePlan,
    subscriptionInfo,
    authReady,
    profileLoading,
    authBusy,
    loginDenganGoogle,
  } = useFirebaseAuth();

  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const isProActive = Boolean(
    authReady &&
      !profileLoading &&
      user &&
      user.emailVerified &&
      effectivePlan === "premium"
  );

  const checkingAccess =
    !authReady || Boolean(user && user.emailVerified && profileLoading);

  useEffect(() => {
    if (!isProActive || !user || !activeBusiness?.id) {
      setTxCloud([]);
      setLoadingCloud(false);
      return;
    }

    const activeBizId = activeBusiness.id;
    setLoadingCloud(true);
    const unsub = onSnapshot(
      query(
        collection(db, "transactions"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(200)
      ),
      (snap) => {
        setTxCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CashTransactionRecord, "id">),
            }))
            .filter((t) => t.businessId === activeBizId)
        );
        setLoadingCloud(false);
      },
      (err) => {
        setLoadingCloud(false);
        handleFirestoreError(err, OperationType.LIST, "transactions");
      }
    );

    return () => unsub();
  }, [isProActive, user, activeBusiness?.id]);

  const txAktif = useMemo(() => {
    if (!isProActive) return [];
    return [...txCloud].sort((a, b) => {
      const cmpDate = b.date.localeCompare(a.date);
      if (cmpDate !== 0) return cmpDate;
      return (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0);
    });
  }, [isProActive, txCloud]);

  const ringkasan = useMemo(() => hitungRingkasanKas(txAktif), [txAktif]);
  const aktivitasTerbaru = useMemo(() => txAktif.slice(0, 4), [txAktif]);

  const namaSapaan =
    activeBusiness?.name ||
    profile?.businessName ||
    profile?.displayName ||
    user?.displayName ||
    "Pemilik Usaha";

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* 1. Salam Singkat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {user && (
            <Link href="/paket" aria-label="Lihat profil pengguna">
              <UserAvatar
                photoURL={profile?.photoURL || user.photoURL}
                nama={namaSapaan}
                size="md"
              />
            </Link>
          )}
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Halo, {namaSapaan}
            </h1>
            {user ? (
              <p className="mt-0.5 truncate font-body text-xs text-muted">
                <Link
                  href="/paket"
                  className="font-mono font-semibold text-forest hover:underline"
                >
                  {effectivePlan === "premium" ? "Akun Pro" : "Akun Gratis"}
                </Link>
                {user.email ? ` · ${user.email}` : ""}
              </p>
            ) : (
              <p className="mt-0.5 font-body text-xs text-muted">
                Kelola HPP, nota PDF gratis, analisis usaha, dan pembukuan UMKM
              </p>
            )}
          </div>
        </div>

        {authReady && !user && (
          <button
            type="button"
            onClick={() => void loginDenganGoogle()}
            disabled={authBusy}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest disabled:opacity-50"
          >
            <LogIn className="h-3.5 w-3.5 text-forest" />
            <span>{authBusy ? "Menghubungkan..." : "Masuk Google"}</span>
          </button>
        )}
      </div>

      <AuthErrorAlert />

      <PemilihUsahaAktif variant="banner" />

      {/* 2. Ringkasan Keuangan (Dark Green Surface) */}
      <section aria-label="Ringkasan Keuangan">
        <div className="rounded-2xl bg-forest-dark p-5 text-white shadow-card sm:p-6">
          {checkingAccess ? (
            <div className="space-y-3 py-2">
              <div className="h-4 w-28 animate-pulse rounded bg-white/15" />
              <div className="h-8 w-44 animate-pulse rounded bg-white/15" />
              <div className="mt-4 grid grid-cols-2 gap-3 pt-2">
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
              </div>
            </div>
          ) : isProActive && !activeBusiness ? (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-body text-xs font-medium text-white/75">
                  Saldo Usaha
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                  Buat atau pilih Profil Usaha aktif
                </h2>
                <p className="mt-1 font-body text-xs text-white/80">
                  Saldo kas, buku kas, stok, nota, dan laporan kini terpisah rapi untuk setiap usaha.
                </p>
              </div>
              <Link
                href="/profil-usaha"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest-soft"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Kelola Profil Usaha</span>
              </Link>
            </div>
          ) : isProActive ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-body text-xs font-medium text-white/75">
                    Saldo Usaha · {activeBusiness?.name}
                  </p>
                  {loadingCloud ? (
                    <div className="mt-2 h-8 w-44 animate-pulse rounded-lg bg-white/15" />
                  ) : (
                    <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                      <p className="font-mono text-2xl font-bold tabular-nums tracking-tight text-white sm:text-3xl">
                        {formatRupiah(ringkasan.saldoBersih)}
                      </p>
                      <span
                        className={`font-body text-xs font-semibold ${
                          txAktif.length === 0
                            ? "text-white/70"
                            : ringkasan.saldoBersih >= 0
                            ? "text-forest-soft"
                            : "text-red-200"
                        }`}
                      >
                        {txAktif.length === 0
                          ? "Belum ada catatan"
                          : ringkasan.saldoBersih >= 0
                          ? "Surplus"
                          : "Defisit"}
                      </span>
                    </div>
                  )}
                </div>

                <Link
                  href="/buku-kas"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest-soft"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Catat Kas</span>
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-4 sm:gap-4">
                <div className="rounded-xl bg-white/10 p-3 sm:p-3.5">
                  <div className="flex items-center gap-1.5 text-white/80">
                    <ArrowDownLeft className="h-3.5 w-3.5 text-forest-soft" />
                    <span className="font-body text-[11px] font-medium sm:text-xs">
                      Pemasukan
                    </span>
                  </div>
                  {loadingCloud ? (
                    <div className="mt-1.5 h-6 w-24 animate-pulse rounded bg-white/15" />
                  ) : (
                    <p className="mt-1 truncate font-mono text-sm font-bold tabular-nums text-white sm:text-lg">
                      {formatRupiah(ringkasan.totalMasuk)}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-white/10 p-3 sm:p-3.5">
                  <div className="flex items-center gap-1.5 text-white/80">
                    <ArrowUpRight className="h-3.5 w-3.5 text-red-200" />
                    <span className="font-body text-[11px] font-medium sm:text-xs">
                      Pengeluaran
                    </span>
                  </div>
                  {loadingCloud ? (
                    <div className="mt-1.5 h-6 w-24 animate-pulse rounded bg-white/15" />
                  ) : (
                    <p className="mt-1 truncate font-mono text-sm font-bold tabular-nums text-white sm:text-lg">
                      {formatRupiah(ringkasan.totalKeluar)}
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-forest-soft">
                  <Lock className="h-3 w-3" />
                  <span>Buku Kas · CuanKit Pro</span>
                </div>
                <h2 className="mt-2.5 font-display text-xl font-bold text-white sm:text-2xl">
                  {subscriptionInfo.isExpired
                    ? "Masa Aktif CuanKit Pro Telah Berakhir"
                    : "Pantau Saldo, Buku Kas & Laporan Usaha di CuanKit Pro"}
                </h2>
                <p className="mt-1 font-body text-xs leading-relaxed text-white/80">
                  {subscriptionInfo.isExpired
                    ? "Seluruh data transaksi Anda tetap tersimpan aman di cloud. Fitur gratis (Kalkulator HPP, Analisis Usaha, Artikel, Cetak/PDF Nota) tetap bebas digunakan."
                    : "Fitur Kalkulator HPP, Analisis Usaha, Artikel, dan Generator Nota PDF gratis tanpa batas. Aktifkan CuanKit Pro untuk Buku Kas, riwayat nota cloud, Stok, Katalog, dan Laporan."}
                </p>
              </div>
              <Link
                href="/paket"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest-soft"
              >
                <Crown className="h-3.5 w-3.5 text-forest" />
                <span>Lihat Paket Pro</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. Empat Fitur Utama */}
      <section aria-label="Fitur Utama">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-body text-sm font-semibold text-ink">
            Fitur Utama
          </h2>
          <Link
            href="/alat"
            className="inline-flex min-h-[36px] items-center gap-1 font-body text-xs font-semibold text-forest hover:underline"
          >
            <span>Semua tools</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FITUR_UTAMA.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-[96px] flex-col justify-between rounded-2xl border border-ink/10 bg-surface p-4 shadow-card transition hover:border-forest/40 hover:bg-forest-soft/30 active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest transition group-hover:bg-forest-dark group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      item.tier === "pro"
                        ? "bg-forest-dark/10 text-forest-dark"
                        : "bg-forest-soft text-forest"
                    }`}
                  >
                    {item.tier === "pro" ? "Pro" : "Gratis"}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-body text-sm font-semibold text-ink">
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-body text-[11px] text-muted">
                    {item.ringkas}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Menu Tambahan Ringkas */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MENU_TAMBAHAN.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-ink/10 bg-surface px-3.5 py-2.5 transition hover:border-forest/30 hover:bg-forest-soft/20"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-forest" />
                  <span className="truncate font-body text-xs font-semibold text-ink">
                    {tool.label}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-forest-dark/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-forest-dark">
                  Pro
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Aktivitas Terakhir */}
      <section aria-label="Aktivitas Terakhir">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-body text-sm font-semibold text-ink">
            Aktivitas Terakhir
          </h2>
          <Link
            href="/laporan"
            className="inline-flex min-h-[36px] items-center gap-1 font-body text-xs font-semibold text-forest hover:underline"
          >
            <span>Lihat laporan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-surface shadow-card">
          {checkingAccess || loadingCloud ? (
            <div className="space-y-3 p-4">
              <div className="h-10 animate-pulse rounded-xl bg-paperDark" />
              <div className="h-10 animate-pulse rounded-xl bg-paperDark" />
            </div>
          ) : !isProActive ? (
            <div className="flex flex-col items-center px-5 py-7 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-soft text-forest">
                <Lock className="h-5 w-5" />
              </div>
              <p className="mt-3 font-body text-sm font-semibold text-ink">
                {subscriptionInfo.isExpired
                  ? "Riwayat transaksi Anda tersimpan aman"
                  : "Riwayat Transaksi & Buku Kas Tersedia di CuanKit Pro"}
              </p>
              <p className="mt-1 max-w-md font-body text-xs text-muted">
                Catat pemasukan, pengeluaran, mutasi stok, utang-piutang, dan pantau aktivitas usaha Anda langsung dari cloud dengan CuanKit Pro.
              </p>
              <Link
                href="/paket"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest"
              >
                <Crown className="h-3.5 w-3.5" />
                <span>Lihat Manfaat Pro</span>
              </Link>
            </div>
          ) : aktivitasTerbaru.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-7 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-paper text-muted">
                <Wallet className="h-5 w-5" />
              </div>
              <p className="mt-3 font-body text-sm font-semibold text-ink">
                Belum ada transaksi tercatat
              </p>
              <p className="mt-1 max-w-xs font-body text-xs text-muted">
                Catat pemasukan atau pengeluaran pertama Anda agar saldo usaha terhitung otomatis.
              </p>
              <Link
                href="/buku-kas"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-dark"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Catat Transaksi</span>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">
              {aktivitasTerbaru.map((tx) => {
                const isMasuk = tx.type === "masuk";
                return (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isMasuk
                            ? "bg-forest-soft text-forest"
                            : "bg-ledger/10 text-ledger"
                        }`}
                      >
                        {isMasuk ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-body text-sm font-medium text-ink">
                          {tx.description || tx.category}
                        </p>
                        <p className="font-body text-[11px] text-muted">
                          {tx.category} · {formatTanggalPendekID(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                        isMasuk ? "text-forest" : "text-ledger"
                      }`}
                    >
                      {isMasuk ? "+" : "-"}
                      {formatRupiah(tx.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* 5. Penawaran Produk Digital & CuanKit Pro */}
      <section aria-label="Produk Digital dan CuanKit Pro">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-body text-sm font-semibold text-ink">
            Tingkatkan Usaha Anda
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/produk-digital"
            className="group flex flex-col justify-between rounded-2xl border border-ink/10 bg-surface p-5 shadow-card transition hover:border-forest/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold text-forest">
                  Produk Digital · Mulai Rp 39.000
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-ink">
                  Template HPP &amp; Pembukuan UMKM
                </h3>
                <p className="mt-1 font-body text-xs text-muted">
                  Spreadsheet Excel &amp; Google Sheets siap pakai plus panduan usaha.
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1 font-body text-xs font-semibold text-forest group-hover:underline">
              <span>Lihat Template &amp; Panduan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link
            href="/paket"
            className="group flex flex-col justify-between rounded-2xl border border-forest/30 bg-forest-soft/45 p-5 shadow-card transition hover:border-forest"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold text-forest-dark">
                  CuanKit Pro · {formatRupiah(HARGA_PREMIUM_BULANAN)}/bln
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-ink">
                  Buku Kas, Stok, Katalog &amp; Laporan Lengkap
                </h3>
                <p className="mt-1 font-body text-xs text-muted">
                  Simpan riwayat nota &amp; transaksi cloud, atau hemat tahunan {formatRupiah(HARGA_PREMIUM_TAHUNAN)}/thn.
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-dark text-white">
                <Crown className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1 font-body text-xs font-semibold text-forest-dark group-hover:underline">
              <span>Bandingkan Gratis vs Pro</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
