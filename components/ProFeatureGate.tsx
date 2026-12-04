"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Calculator,
  Check,
  Compass,
  Crown,
  HandCoins,
  Lock,
  LogIn,
  Receipt,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import { formatRupiah } from "@/lib/hitung";
import {
  formatTanggalLanggananID,
  HARGA_PREMIUM_BULANAN,
  HARGA_PREMIUM_TAHUNAN,
  MANFAAT_PRO_RINGKAS,
} from "@/lib/paket";

type GateIconKey = "wallet" | "boxes" | "store" | "barChart" | "handCoins" | "receipt";

const GATE_ICONS: Record<GateIconKey, LucideIcon> = {
  wallet: Wallet,
  boxes: Boxes,
  store: Store,
  barChart: BarChart3,
  handCoins: HandCoins,
  receipt: Receipt,
};

export default function ProFeatureGate({
  fiturNama,
  fiturDeskripsi,
  icon = "wallet",
}: {
  fiturNama: string;
  fiturDeskripsi: string;
  icon?: GateIconKey;
}) {
  const {
    user,
    profile,
    subscriptionInfo,
    authReady,
    profileLoading,
    authBusy,
    loginDenganGoogle,
  } = useFirebaseAuth();

  if (!authReady || (user && user.emailVerified && profileLoading)) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-2xl bg-paperDark" />
        <div className="h-48 animate-pulse rounded-2xl bg-paperDark" />
      </div>
    );
  }

  const Icon = GATE_ICONS[icon];
  const emailAktif = profile?.email || user?.email || "";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-forest/25 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-dark text-white">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-forest-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-forest-dark">
                <Crown className="h-3.5 w-3.5" />
                <span>Fitur CuanKit Pro</span>
              </span>
              <h2 className="mt-2 font-display text-xl font-bold text-ink sm:text-2xl">
                {fiturNama}
              </h2>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-muted">
                {fiturDeskripsi}
              </p>
            </div>
          </div>
        </div>

        {/* Status Akun Saat Ini */}
        <div className="mt-5 rounded-xl border border-ink/10 bg-paper px-4 py-3.5">
          {!user ? (
            <p className="font-body text-xs leading-relaxed text-ink">
              Anda belum masuk akun. Fitur ini hanya tersedia untuk pengguna dengan status{" "}
              <strong className="text-forest-dark">CuanKit Pro aktif</strong>.
            </p>
          ) : !user.emailVerified ? (
            <p className="font-body text-xs leading-relaxed text-ledger">
              Email akun Google Anda belum terverifikasi. Gunakan akun Google terverifikasi dan aktifkan CuanKit Pro untuk membuka fitur ini.
            </p>
          ) : subscriptionInfo.isExpired ? (
            <p className="font-body text-xs leading-relaxed text-ink">
              Masa berlaku CuanKit Pro untuk <span className="font-semibold">{emailAktif}</span> berakhir pada{" "}
              <span className="font-mono font-semibold text-ledger">
                {formatTanggalLanggananID(subscriptionInfo.endAtMs)}
              </span>
              . Data yang sudah pernah Anda simpan tetap tersimpan aman dan dapat dibuka kembali setelah Pro diperpanjang.
            </p>
          ) : (
            <p className="font-body text-xs leading-relaxed text-ink">
              Akun <span className="font-semibold">{emailAktif}</span> saat ini menggunakan paket{" "}
              <span className="font-mono font-semibold text-forest-dark">Gratis</span>. Upgrade ke{" "}
              <strong>CuanKit Pro</strong> untuk membuka fitur ini serta seluruh pencatatan operasional usaha. Data yang pernah tersimpan tetap aman.
            </p>
          )}
        </div>

        {/* Manfaat CuanKit Pro */}
        <div className="mt-5 rounded-xl border border-forest/15 bg-forest-soft/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-body text-xs font-semibold text-forest-dark">
              Yang Anda dapatkan di CuanKit Pro
            </p>
            <p className="font-mono text-xs font-bold text-forest-dark">
              {formatRupiah(HARGA_PREMIUM_BULANAN)}/bln atau {formatRupiah(HARGA_PREMIUM_TAHUNAN)}/thn
            </p>
          </div>
          <ul className="mt-3 space-y-2">
            {MANFAAT_PRO_RINGKAS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 font-body text-xs leading-relaxed text-ink"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <AuthErrorAlert className="mt-4" />

        {/* CTA Utama */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            href="/paket"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-sm font-semibold text-white shadow-sm transition hover:bg-forest"
          >
            <Lock className="h-4 w-4" />
            <span>Lihat Paket &amp; Aktivasi Pro</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          {!user && (
            <button
              type="button"
              onClick={() => void loginDenganGoogle()}
              disabled={authBusy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-ink/15 bg-surface px-4 py-2.5 font-body text-sm font-semibold text-ink transition hover:border-forest hover:text-forest disabled:opacity-50"
            >
              <LogIn className="h-4 w-4 text-forest" />
              <span>{authBusy ? "Menghubungkan..." : "Masuk dengan Google"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Pintasan Fitur Gratis yang Tetap Bebas Dipakai */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
        <p className="font-body text-xs font-semibold text-ink">
          Fitur Gratis yang bisa langsung dipakai sekarang:
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Link
            href="/kalkulator-hpp#kalkulator"
            className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
          >
            <Calculator className="h-4 w-4 shrink-0 text-forest" />
            <span>Kalkulator HPP</span>
          </Link>
          <Link
            href="/analisis-usaha"
            className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
          >
            <Compass className="h-4 w-4 shrink-0 text-forest" />
            <span>Analisis Usaha</span>
          </Link>
          <Link
            href="/generator-nota"
            className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
          >
            <Receipt className="h-4 w-4 shrink-0 text-forest" />
            <span>Buat &amp; Cetak Nota</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
