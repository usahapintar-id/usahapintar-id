"use client";

import Link from "next/link";
import { LogIn, LogOut, ShieldCheck, UserCheck } from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import { hitungStatusKuotaNota } from "@/lib/paket";
import { kuotaTerpakaiBulanBerjalan } from "@/lib/nota";

export default function AuthAkunPanel({
  ringkas = false,
}: {
  ringkas?: boolean;
}) {
  const {
    user,
    profile,
    authReady,
    authBusy,
    authError,
    clearAuthError,
    loginDenganGoogle,
    logout,
  } = useFirebaseAuth();

  const terpakai = kuotaTerpakaiBulanBerjalan(
    profile?.invoiceMonthKey,
    profile?.invoiceCountThisMonth
  );
  const plan = profile?.plan ?? "gratis";
  const kuota = hitungStatusKuotaNota(plan, terpakai);

  if (!authReady) {
    return (
      <div className="rounded-xl border border-ink/10 bg-surface px-4 py-3">
        <div className="h-4 w-44 animate-pulse rounded bg-paperDark" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-ink/10 bg-surface px-4 py-3">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-body text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
            <span>
              Masuk Google untuk sinkronisasi otomatis antar HP dan laptop.
            </span>
          </div>
          <button
            type="button"
            onClick={() => void loginDenganGoogle()}
            disabled={authBusy}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest-light disabled:opacity-50"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{authBusy ? "Menghubungkan..." : "Masuk Google"}</span>
          </button>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-2.5 flex items-center justify-between gap-3 rounded-lg bg-ledger/5 px-3 py-2 font-body text-xs text-ledger"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="font-semibold underline"
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-ink/10 bg-surface px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1.5 font-body font-semibold text-ink">
            <UserCheck className="h-3.5 w-3.5 text-forest" />
            <span className="truncate">
              {profile?.displayName || user.displayName || "Pemilik Usaha"}
            </span>
          </span>
          <span className="text-muted">·</span>
          <span className="font-mono font-semibold text-forest">
            {plan === "premium" ? "Pro" : "Gratis"}
          </span>
          {!ringkas && (
            <>
              <span className="text-muted">·</span>
              <span className="font-mono tabular-nums text-muted">
                {kuota.batas === null
                  ? `${kuota.terpakai} nota`
                  : `${kuota.terpakai}/${kuota.batas} nota`}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/paket"
            className="rounded-lg border border-ink/10 bg-paper px-3 py-1.5 font-body text-xs font-medium text-ink transition hover:border-forest/30 hover:text-forest"
          >
            Profil
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            disabled={authBusy}
            className="inline-flex items-center gap-1 rounded-lg border border-ink/10 bg-paper px-3 py-1.5 font-body text-xs font-medium text-muted transition hover:text-ink disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="mt-2 rounded-lg bg-ledger/5 px-3 py-1.5 font-body text-xs text-ledger"
        >
          {authError}
        </div>
      )}
    </div>
  );
}
