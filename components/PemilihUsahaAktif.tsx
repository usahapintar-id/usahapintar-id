"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Check, ChevronDown, Package, Plus } from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";

export default function PemilihUsahaAktif({
  variant = "banner",
  showProductLink = true,
}: {
  variant?: "sidebar" | "banner";
  showProductLink?: boolean;
}) {
  const {
    user,
    businesses,
    activeBusiness,
    businessesLoading,
    authReady,
    switchActiveBusiness,
  } = useFirebaseAuth();

  const [switching, setSwitching] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [errorSwitch, setErrorSwitch] = useState<string | null>(null);

  if (!authReady || !user || !user.emailVerified) {
    return null;
  }

  async function handleSelectBusiness(businessId: string) {
    const target = businesses.find((b) => b.id === businessId);
    if (!target || target.id === activeBusiness?.id) {
      setOpenMenu(false);
      return;
    }
    setSwitching(true);
    setErrorSwitch(null);
    try {
      await switchActiveBusiness(target);
      setOpenMenu(false);
    } catch (err) {
      setErrorSwitch(
        err instanceof Error ? err.message : "Gagal berpindah profil usaha."
      );
    } finally {
      setSwitching(false);
    }
  }

  if (variant === "sidebar") {
    return (
      <div className="mb-3 border-b border-ink/10 pb-3">
        <div className="px-1">
          <p className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
            Usaha Aktif
          </p>
          {businessesLoading ? (
            <div className="mt-1.5 h-11 animate-pulse rounded-xl bg-paperDark" />
          ) : businesses.length === 0 ? (
            <Link
              href="/profil-usaha"
              className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-dashed border-forest/40 bg-forest-soft/50 px-3 py-2.5 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest-soft"
            >
              <span className="truncate">Buat Profil Usaha</span>
              <Plus className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : (
            <div className="relative mt-1.5">
              <button
                type="button"
                disabled={switching}
                onClick={() => setOpenMenu((v) => !v)}
                aria-expanded={openMenu}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-ink/10 bg-paper px-2.5 py-2 text-left transition hover:border-forest/40 disabled:opacity-60"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink/10 bg-surface">
                    {activeBusiness?.logoData ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeBusiness.logoData}
                        alt={activeBusiness.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Building2 className="h-3.5 w-3.5 text-forest" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-body text-xs font-semibold text-ink">
                      {activeBusiness?.name || "Pilih Usaha"}
                    </p>
                    <p className="truncate font-body text-[10px] text-muted">
                      {activeBusiness?.category || "UMKM"}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-muted transition ${
                    openMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu && (
                <div className="mt-1.5 space-y-1 rounded-xl border border-ink/15 bg-surface p-1.5 shadow-card">
                  {businesses.map((biz) => {
                    const terpilih = biz.id === activeBusiness?.id;
                    return (
                      <button
                        key={biz.id}
                        type="button"
                        disabled={switching}
                        onClick={() => void handleSelectBusiness(biz.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-body text-xs transition ${
                          terpilih
                            ? "bg-forest-soft font-semibold text-forest-dark"
                            : "text-ink hover:bg-paperDark"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate">{biz.name}</p>
                          <p className="truncate text-[10px] text-muted">
                            {biz.category}
                            {!biz.isActive ? " · Nonaktif" : ""}
                          </p>
                        </div>
                        {terpilih && <Check className="h-3.5 w-3.5 shrink-0 text-forest" />}
                      </button>
                    );
                  })}
                  <div className="border-t border-ink/10 pt-1">
                    <Link
                      href="/profil-usaha"
                      onClick={() => setOpenMenu(false)}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 font-body text-[11px] font-semibold text-forest hover:bg-forest-soft/60"
                    >
                      <span>Kelola Profil Usaha</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
          {errorSwitch && (
            <p role="alert" className="mt-1 px-1 font-body text-[10px] text-ledger">
              {errorSwitch}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card sm:px-5">
      {businessesLoading ? (
        <div className="h-10 animate-pulse rounded-xl bg-paperDark" />
      ) : businesses.length === 0 ? (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-ink">
                Belum ada profil usaha terdaftar
              </p>
              <p className="font-body text-xs text-muted">
                Buat profil usaha pertama Anda agar data produk, kop nota, dan fitur usaha lainnya tersimpan rapi per bisnis.
              </p>
            </div>
          </div>
          <Link
            href="/profil-usaha"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Buat Profil Usaha</span>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-paper">
              {activeBusiness?.logoData ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeBusiness.logoData}
                  alt={activeBusiness.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Building2 className="h-5 w-5 text-forest" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
                  Usaha Aktif
                </span>
                {activeBusiness && !activeBusiness.isActive && (
                  <span className="font-mono text-[11px] font-semibold text-ledger">
                    · Nonaktif
                  </span>
                )}
              </div>
              <p className="truncate font-display text-base font-semibold text-ink">
                {activeBusiness?.name || "Pilih Profil Usaha"}
              </p>
              <p className="truncate font-body text-xs text-muted">
                {activeBusiness?.category || "UMKM"}
                {activeBusiness?.address ? ` · ${activeBusiness.address}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {businesses.length > 1 && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="pemilih-usaha-aktif-select"
                  className="sr-only"
                >
                  Pindah profil usaha aktif
                </label>
                <select
                  id="pemilih-usaha-aktif-select"
                  value={activeBusiness?.id || ""}
                  disabled={switching}
                  onChange={(e) => void handleSelectBusiness(e.target.value)}
                  className="h-10 max-w-[220px] rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-semibold text-ink focus:border-forest focus:outline-none disabled:opacity-60"
                >
                  {businesses.map((biz) => (
                    <option key={biz.id} value={biz.id}>
                      {biz.name}
                      {!biz.isActive ? " (Nonaktif)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showProductLink && (
              <Link
                href="/produk"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-forest/30 bg-forest-soft px-3.5 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
              >
                <Package className="h-3.5 w-3.5" />
                <span>Data Produk</span>
              </Link>
            )}

            <Link
              href="/profil-usaha"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
            >
              <span>Kelola Usaha</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {errorSwitch && (
        <p role="alert" className="mt-2 font-body text-xs text-ledger">
          {errorSwitch}
        </p>
      )}
    </div>
  );
}
