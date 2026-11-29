"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, limit, onSnapshot, query, where } from "firebase/firestore";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Boxes,
  Calculator,
  Compass,
  HandCoins,
  LogIn,
  Plus,
  Receipt,
  SlidersHorizontal,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import {
  bacaTransaksiLokalKas,
  formatTanggalPendekID,
  hitungRingkasanKas,
  type CashTransactionRecord,
} from "@/lib/bukuKas";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";

const MENU_TOOLS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/kalkulator-hpp#kalkulator", label: "Kalkulator HPP", icon: Calculator },
  { href: "/buku-kas", label: "Buku Kas", icon: Wallet },
  { href: "/generator-nota", label: "Buat Nota", icon: Receipt },
  { href: "/stok", label: "Stok Barang", icon: Boxes },
  { href: "/utang-piutang", label: "Utang Piutang", icon: HandCoins },
  { href: "/analisis-usaha", label: "Analisis Usaha", icon: Compass },
  { href: "/skala-produksi", label: "Kalkulator Produksi", icon: SlidersHorizontal },
  { href: "/katalog", label: "Katalog Digital", icon: Store },
  { href: "/asisten-ai", label: "Asisten AI", icon: Bot },
];

export default function BerandaDashboard() {
  const { user, profile, authReady, authBusy, loginDenganGoogle } =
    useFirebaseAuth();

  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [txLokal, setTxLokal] = useState<CashTransactionRecord[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);

  useEffect(() => {
    setTxLokal(bacaTransaksiLokalKas());
  }, []);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setTxCloud([]);
      setLoadingCloud(false);
      return;
    }

    setLoadingCloud(true);
    const unsub = onSnapshot(
      query(
        collection(db, "transactions"),
        where("ownerId", "==", user.uid),
        limit(200)
      ),
      (snap) => {
        setTxCloud(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CashTransactionRecord, "id">),
          }))
        );
        setLoadingCloud(false);
      },
      (err) => {
        setLoadingCloud(false);
        handleFirestoreError(err, OperationType.LIST, "transactions");
      }
    );

    return () => unsub();
  }, [authReady, user]);

  const txAktif = useMemo(() => {
    const sumber = user ? txCloud : txLokal;
    return [...sumber].sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
  }, [user, txCloud, txLokal]);

  const ringkasan = useMemo(() => hitungRingkasanKas(txAktif), [txAktif]);
  const aktivitasTerbaru = useMemo(() => txAktif.slice(0, 5), [txAktif]);

  const namaSapaan =
    profile?.businessName ||
    profile?.displayName ||
    user?.displayName ||
    "Pemilik Usaha";

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* 1. Salam Singkat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Halo, {namaSapaan}
          </h1>
          <p className="mt-0.5 font-body text-xs text-muted">
            Ringkasan keuangan dan alat usaha Anda
          </p>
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

      {/* 2. Ringkasan Keuangan (Data Nyata) */}
      <section aria-label="Ringkasan Keuangan">
        <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-body text-xs font-medium text-muted">
                Saldo Usaha
              </p>
              {loadingCloud ? (
                <div className="mt-1.5 h-8 w-40 animate-pulse rounded-lg bg-paperDark" />
              ) : (
                <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                  <p
                    className={`font-mono text-2xl font-bold tabular-nums tracking-tight sm:text-3xl ${
                      ringkasan.saldoBersih >= 0 ? "text-ink" : "text-ledger"
                    }`}
                  >
                    {formatRupiah(ringkasan.saldoBersih)}
                  </p>
                  <span
                    className={`font-body text-xs font-semibold ${
                      txAktif.length === 0
                        ? "text-muted"
                        : ringkasan.saldoBersih >= 0
                        ? "text-forest"
                        : "text-ledger"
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
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-forest px-3.5 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catat Kas</span>
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-ink/10 pt-4 sm:gap-4">
            <div className="rounded-xl bg-paper p-3 sm:p-3.5">
              <div className="flex items-center gap-1.5 text-muted">
                <ArrowDownLeft className="h-3.5 w-3.5 text-forest" />
                <span className="font-body text-[11px] font-medium sm:text-xs">
                  Total Pemasukan
                </span>
              </div>
              {loadingCloud ? (
                <div className="mt-1.5 h-6 w-24 animate-pulse rounded bg-paperDark" />
              ) : (
                <p className="mt-1 truncate font-mono text-sm font-bold tabular-nums text-forest sm:text-lg">
                  {formatRupiah(ringkasan.totalMasuk)}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-paper p-3 sm:p-3.5">
              <div className="flex items-center gap-1.5 text-muted">
                <ArrowUpRight className="h-3.5 w-3.5 text-ledger" />
                <span className="font-body text-[11px] font-medium sm:text-xs">
                  Total Pengeluaran
                </span>
              </div>
              {loadingCloud ? (
                <div className="mt-1.5 h-6 w-24 animate-pulse rounded bg-paperDark" />
              ) : (
                <p className="mt-1 truncate font-mono text-sm font-bold tabular-nums text-ledger sm:text-lg">
                  {formatRupiah(ringkasan.totalKeluar)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Menu Tools (Grid 3 Kolom di Smartphone) */}
      <section aria-label="Menu Tools">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-body text-sm font-semibold text-ink">
            Menu Tools
          </h2>
          <Link
            href="/alat"
            className="inline-flex min-h-[36px] items-center gap-1 font-body text-xs font-semibold text-forest hover:underline"
          >
            <span>Semua alat</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-3">
          {MENU_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl border border-ink/10 bg-surface p-3 text-center shadow-card transition hover:border-forest/40 hover:bg-forest-soft/30 active:scale-[0.98]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest transition group-hover:bg-forest group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="line-clamp-2 font-body text-[11px] font-semibold leading-tight text-ink sm:text-xs">
                  {tool.label}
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
          {loadingCloud ? (
            <div className="space-y-3 p-4">
              <div className="h-10 animate-pulse rounded-xl bg-paperDark" />
              <div className="h-10 animate-pulse rounded-xl bg-paperDark" />
            </div>
          ) : aktivitasTerbaru.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-8 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-paper text-muted">
                <Wallet className="h-5 w-5" />
              </div>
              <p className="mt-3 font-body text-sm font-semibold text-ink">
                Belum ada transaksi tercatat
              </p>
              <p className="mt-1 max-w-xs font-body text-xs text-muted">
                Catat pemasukan atau pengeluaran pertama Anda agar saldo dan
                laporan kas terhitung otomatis.
              </p>
              <Link
                href="/buku-kas"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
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
    </div>
  );
}
