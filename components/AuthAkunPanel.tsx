"use client";

import Link from "next/link";
import { LogIn, LogOut, ShieldCheck } from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import UserAvatar from "@/components/UserAvatar";

export default function AuthAkunPanel({
  ringkas = false,
}: {
  ringkas?: boolean;
}) {
  const {
    user,
    profile,
    effectivePlan,
    authReady,
    authBusy,
    loginDenganGoogle,
    logout,
  } = useFirebaseAuth();

  const plan = effectivePlan;

  if (!authReady) {
    return (
      <div className="rounded-xl border border-ink/10 bg-surface px-4 py-3 print:hidden">
        <div className="h-4 w-44 animate-pulse rounded bg-paperDark" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-ink/10 bg-surface px-4 py-3 print:hidden">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-body text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
            <span>
              Masuk Google untuk sinkronisasi profil usaha antar HP dan laptop.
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

        <AuthErrorAlert className="mt-2.5" />
      </div>
    );
  }

  const namaAkun =
    profile?.displayName || user.displayName || "Pemilik Usaha";
  const emailAkun = profile?.email || user.email || "";

  return (
    <div className="rounded-xl border border-ink/10 bg-surface px-4 py-3 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5 text-xs">
          <UserAvatar
            photoURL={profile?.photoURL || user.photoURL}
            nama={namaAkun}
            size="sm"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="truncate font-body font-semibold text-ink">
                {namaAkun}
              </span>
              <span className="text-muted">·</span>
              <span className="font-mono font-semibold text-forest">
                {plan === "premium" ? "Pro" : "Gratis"}
              </span>
              {!ringkas && (
                <>
                  <span className="text-muted">·</span>
                  <span className="font-body text-muted">
                    {plan === "premium"
                      ? "Simpan Riwayat Cloud Aktif"
                      : "Buat, Cetak & PDF Gratis"}
                  </span>
                </>
              )}
            </div>
            {emailAkun && (
              <p className="truncate font-body text-[11px] text-muted">
                {emailAkun}
              </p>
            )}
          </div>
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

      <AuthErrorAlert className="mt-2" />
    </div>
  );
}
