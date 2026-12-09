"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Building2,
  Calculator,
  Crown,
  GraduationCap,
  HandCoins,
  HelpCircle,
  LogIn,
  Package,
  Plus,
  Receipt,
  Sparkles,
  Wallet,
} from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import OnboardingPanduan from "@/components/OnboardingPanduan";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";
import UserAvatar from "@/components/UserAvatar";
import type { AcademyUserProgress } from "@/lib/academy";
import {
  formatTanggalPendekID,
  type CashTransactionRecord,
} from "@/lib/bukuKas";
import {
  apakahHarusTampilOnboarding,
  hitungRingkasanUsahaDashboard,
  pilihDaftarRekomendasiAcademyDashboard,
  susunInformasiUsahaDashboard,
  tentukanKondisiOperasionalDashboard,
  tentukanSapaanWaktu,
  type PeriodeRingkasanDashboard,
} from "@/lib/dashboard";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";
import { tanggalHariIniISO } from "@/lib/paket";
import type { BusinessProductRecord } from "@/lib/produkUsaha";
import {
  buatProfilUsahaFirestore,
  KATEGORI_USAHA_UMUM,
} from "@/lib/profilUsaha";
import type { InventoryItemRecord } from "@/lib/stok";
import type { DebtRecord } from "@/lib/utangPiutang";

function PanduanQueryListener({
  onChange,
}: {
  onChange: (open: boolean) => void;
}) {
  const searchParams = useSearchParams();
  useEffect(() => {
    onChange(searchParams.get("panduan") === "1");
  }, [searchParams, onChange]);
  return null;
}

export default function BerandaDashboard() {
  const router = useRouter();
  const {
    user,
    profile,
    businesses,
    activeBusiness,
    businessesLoading,
    effectivePlan,
    subscriptionInfo,
    authReady,
    profileLoading,
    authBusy,
    loginDenganGoogle,
    simpanStatusOnboarding,
  } = useFirebaseAuth();

  const [periode, setPeriode] = useState<PeriodeRingkasanDashboard>("hari_ini");
  const [txCloud, setTxCloud] = useState<CashTransactionRecord[]>([]);
  const [productsCloud, setProductsCloud] = useState<BusinessProductRecord[]>(
    []
  );
  const [inventoryCloud, setInventoryCloud] = useState<InventoryItemRecord[]>(
    []
  );
  const [debtsCloud, setDebtsCloud] = useState<DebtRecord[]>([]);
  const [academyProgress, setAcademyProgress] =
    useState<AcademyUserProgress | null>(null);

  const [loadingTx, setLoadingTx] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [sapaanWaktu, setSapaanWaktu] = useState("Halo");
  const [tanggalHariIni, setTanggalHariIni] = useState("1970-01-01");
  const [forceOpenPanduan, setForceOpenPanduan] = useState(false);
  const [dismissedOnboardingSesi, setDismissedOnboardingSesi] = useState(false);

  useEffect(() => {
    setSapaanWaktu(tentukanSapaanWaktu());
    setTanggalHariIni(tanggalHariIniISO());
  }, []);

  // Form cepat pembuatan profil usaha bila onboarding dilewati dan belum punya usaha
  const [namaUsahaBaru, setNamaUsahaBaru] = useState("");
  const [kategoriUsahaBaru, setKategoriUsahaBaru] = useState<string>(
    KATEGORI_USAHA_UMUM[0]
  );
  const [waUsahaBaru, setWaUsahaBaru] = useState("");
  const [savingUsahaBaru, setSavingUsahaBaru] = useState(false);
  const [errorUsahaBaru, setErrorUsahaBaru] = useState<string | null>(null);

  const isVerifiedSignedIn = Boolean(
    authReady && !profileLoading && user && user.emailVerified
  );

  const isProActive = Boolean(
    isVerifiedSignedIn && effectivePlan === "premium"
  );

  const checkingAccess =
    !authReady ||
    Boolean(user && user.emailVerified && (profileLoading || businessesLoading));

  // Reset fallback dismissal saat status di Firestore berubah ke in_progress atau user berganti
  useEffect(() => {
    if (!user) {
      setDismissedOnboardingSesi(false);
      return;
    }
    if (profile?.onboardingStatus === "in_progress") {
      setDismissedOnboardingSesi(false);
    }
  }, [user, profile?.onboardingStatus]);

  // Muat progres Academy (tersedia untuk seluruh pengguna terverifikasi)
  useEffect(() => {
    if (!isVerifiedSignedIn || !user) {
      setAcademyProgress(null);
      return;
    }

    let cancelled = false;
    getDoc(doc(db, "academyUserProgress", user.uid))
      .then((snap) => {
        if (!cancelled) {
          setAcademyProgress(
            snap.exists() ? (snap.data() as AcademyUserProgress) : null
          );
        }
      })
      .catch(() => {
        if (!cancelled) setAcademyProgress(null);
      });

    return () => {
      cancelled = true;
    };
  }, [isVerifiedSignedIn, user]);

  // Muat Pusat Data Produk aktif (tersedia untuk Gratis & Pro terverifikasi)
  useEffect(() => {
    if (!isVerifiedSignedIn || !user || !activeBusiness?.id) {
      setProductsCloud([]);
      setLoadingProducts(false);
      return;
    }

    const activeBizId = activeBusiness.id;
    setLoadingProducts(true);
    const unsub = onSnapshot(
      query(
        collection(db, "businessProducts"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(100)
      ),
      (snap) => {
        setProductsCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<BusinessProductRecord, "id">),
            }))
            .filter((p) => p.businessId === activeBizId)
        );
        setLoadingProducts(false);
      },
      (err) => {
        setLoadingProducts(false);
        handleFirestoreError(err, OperationType.LIST, "businessProducts");
      }
    );

    return () => unsub();
  }, [isVerifiedSignedIn, user, activeBusiness?.id]);

  // Muat transaksi kas, stok, dan utang-piutang hanya untuk akun Pro aktif & usaha aktif
  useEffect(() => {
    if (!isProActive || !user || !activeBusiness?.id) {
      setTxCloud([]);
      setInventoryCloud([]);
      setDebtsCloud([]);
      setLoadingTx(false);
      return;
    }

    const activeBizId = activeBusiness.id;
    setLoadingTx(true);

    const unsubTx = onSnapshot(
      query(
        collection(db, "transactions"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(250)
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
        setLoadingTx(false);
      },
      (err) => {
        setLoadingTx(false);
        handleFirestoreError(err, OperationType.LIST, "transactions");
      }
    );

    const unsubInv = onSnapshot(
      query(
        collection(db, "inventory"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(100)
      ),
      (snap) => {
        setInventoryCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<InventoryItemRecord, "id">),
            }))
            .filter((it) => it.businessId === activeBizId)
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "inventory")
    );

    const unsubDebts = onSnapshot(
      query(
        collection(db, "debts"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(100)
      ),
      (snap) => {
        setDebtsCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<DebtRecord, "id">),
            }))
            .filter((d) => d.businessId === activeBizId)
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "debts")
    );

    return () => {
      unsubTx();
      unsubInv();
      unsubDebts();
    };
  }, [isProActive, user, activeBusiness?.id]);

  // Isi otomatis nama usaha lama bila ada pada profil akun sebelum multi-usaha
  useEffect(() => {
    if (
      isVerifiedSignedIn &&
      businesses.length === 0 &&
      profile?.businessName &&
      !namaUsahaBaru
    ) {
      setNamaUsahaBaru(profile.businessName);
      setWaUsahaBaru(profile.businessPhone || "");
    }
  }, [isVerifiedSignedIn, businesses.length, profile, namaUsahaBaru]);

  const txAktif = useMemo(() => {
    if (!isProActive) return [];
    return [...txCloud].sort((a, b) => {
      const cmpDate = b.date.localeCompare(a.date);
      if (cmpDate !== 0) return cmpDate;
      return (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0);
    });
  }, [isProActive, txCloud]);

  const ringkasanUsaha = useMemo(
    () => hitungRingkasanUsahaDashboard(txAktif, periode, tanggalHariIni),
    [txAktif, periode, tanggalHariIni]
  );

  const aktivitasTerbaru = useMemo(() => txAktif.slice(0, 5), [txAktif]);

  const produkAktifCount = useMemo(
    () => productsCloud.filter((p) => p.isActive).length,
    [productsCloud]
  );

  const informasiUsaha = useMemo(
    () =>
      susunInformasiUsahaDashboard({
        productsCount: productsCloud.length,
        activeProductsCount: produkAktifCount,
        products: productsCloud,
        inventory: inventoryCloud,
        debts: debtsCloud,
        isProActive,
        hariIni: tanggalHariIni,
      }),
    [
      productsCloud,
      produkAktifCount,
      inventoryCloud,
      debtsCloud,
      isProActive,
      tanggalHariIni,
    ]
  );

  const daftarRekomendasiAcademy = useMemo(
    () =>
      pilihDaftarRekomendasiAcademyDashboard({
        effectivePlan,
        passedLessonIds: academyProgress?.passedLessonIds,
        completedLessonIds: academyProgress?.completedLessonIds,
        hasBusiness: Boolean(activeBusiness),
        hasProducts: productsCloud.length > 0,
        hasTransactions: txAktif.length > 0,
        maxItems: 2,
      }),
    [
      effectivePlan,
      academyProgress,
      activeBusiness,
      productsCloud.length,
      txAktif.length,
    ]
  );

  const namaPemilik =
    profile?.displayName ||
    user?.displayName ||
    profile?.businessName ||
    "Pemilik Usaha";

  const tampilOnboarding = Boolean(
    isVerifiedSignedIn &&
      user &&
      (forceOpenPanduan ||
        (!dismissedOnboardingSesi &&
          apakahHarusTampilOnboarding({
            onboardingStatus: profile?.onboardingStatus,
            businessesCount: businesses.length,
            legacyBusinessName: profile?.businessName,
            forceOpen: false,
          })))
  );

  const kondisiOperasional = tentukanKondisiOperasionalDashboard({
    hasBusiness: Boolean(activeBusiness),
    hasProducts: productsCloud.length > 0,
    hasTransactions: txAktif.length > 0,
  });

  function bersihkanQueryPanduan() {
    if (forceOpenPanduan) {
      setForceOpenPanduan(false);
      router.replace("/");
    }
  }

  async function handleMulaiOnboarding() {
    if (profile?.onboardingStatus !== "completed") {
      await simpanStatusOnboarding("in_progress");
    }
  }

  async function handleLewatiOnboarding() {
    setDismissedOnboardingSesi(true);
    bersihkanQueryPanduan();
    if (profile?.onboardingStatus !== "completed") {
      await simpanStatusOnboarding("skipped");
    }
  }

  async function handleSelesaiOnboarding() {
    setDismissedOnboardingSesi(true);
    bersihkanQueryPanduan();
    await simpanStatusOnboarding("completed");
  }

  async function handleBuatUsahaPertama(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setErrorUsahaBaru(null);
    const nama = namaUsahaBaru.trim();
    if (!nama) {
      setErrorUsahaBaru("Masukkan nama usaha Anda terlebih dahulu.");
      return;
    }
    setSavingUsahaBaru(true);
    try {
      await buatProfilUsahaFirestore({
        uid: user.uid,
        setSebagaiAktif: true,
        input: {
          name: nama,
          category: kategoriUsahaBaru,
          description: "",
          address: profile?.businessAddress || "",
          phone: waUsahaBaru.trim(),
          logoData: profile?.businessLogoData || "",
          startedAt: "",
          isActive: true,
        },
      });
    } catch (err) {
      setErrorUsahaBaru(
        err instanceof Error
          ? err.message
          : "Gagal membuat profil usaha. Silakan coba lagi."
      );
    } finally {
      setSavingUsahaBaru(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <Suspense fallback={null}>
        <PanduanQueryListener onChange={setForceOpenPanduan} />
      </Suspense>

      {/* A. Header Dashboard */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {user && (
            <Link
              href="/paket"
              aria-label="Buka profil akun dan paket"
              className="shrink-0"
            >
              <UserAvatar
                photoURL={profile?.photoURL || user.photoURL}
                nama={activeBusiness?.name || namaPemilik}
                size="md"
              />
            </Link>
          )}
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {sapaanWaktu}, {namaPemilik}
            </h1>
            {user ? (
              <p className="mt-0.5 truncate font-body text-xs text-muted">
                {activeBusiness ? (
                  <>
                    <span className="font-semibold text-ink">
                      {activeBusiness.name}
                    </span>
                    {" · "}
                    <span>{activeBusiness.category}</span>
                    {" · "}
                  </>
                ) : (
                  <span>Belum ada profil usaha · </span>
                )}
                <Link
                  href="/paket"
                  className="font-mono font-semibold text-forest hover:underline"
                >
                  {effectivePlan === "premium" ? "Akun Pro" : "Akun Gratis"}
                </Link>
              </p>
            ) : (
              <p className="mt-0.5 font-body text-xs text-muted">
                Catat kas, hitung HPP, buat nota PDF gratis, dan kelola usaha UMKM
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {authReady && !user ? (
            <button
              type="button"
              onClick={() => void loginDenganGoogle()}
              disabled={authBusy}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>{authBusy ? "Menghubungkan..." : "Masuk Google"}</span>
            </button>
          ) : user ? (
            <>
              <Link
                href="/bantuan"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-ink/10 bg-surface px-3 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
              >
                <HelpCircle className="h-3.5 w-3.5 text-forest" />
                <span>Panduan</span>
              </Link>
              <Link
                href="/paket"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-ink/10 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
              >
                <span>Profil Akun</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
            </>
          ) : null}
        </div>
      </header>

      <AuthErrorAlert />

      {/* Pemilih Usaha Aktif bila sudah punya profil usaha */}
      {isVerifiedSignedIn && businesses.length > 0 && (
        <PemilihUsahaAktif variant="banner" showProductLink={false} />
      )}

      {/* State 1: Loading Awal */}
      {checkingAccess ? (
        <section aria-label="Memuat data usaha" className="space-y-4">
          <div className="h-40 rounded-2xl border border-ink/10 bg-surface p-5">
            <div className="h-4 w-32 rounded bg-paperDark" />
            <div className="mt-3 h-8 w-48 rounded bg-paperDark" />
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="h-12 rounded-xl bg-paperDark" />
              <div className="h-12 rounded-xl bg-paperDark" />
              <div className="h-12 rounded-xl bg-paperDark" />
            </div>
          </div>
        </section>
      ) : !user ? (
        /* State 2: Pengunjung Belum Login */
        <>
          <section
            aria-label="Mulai menggunakan CuanKit"
            className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
                  Aplikasi Pengelola Usaha UMKM
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
                  Masuk akun untuk menyimpan usaha, produk, dan catatan kas Anda
                </h2>
                <p className="mt-1.5 font-body text-xs leading-relaxed text-muted">
                  Anda juga bisa langsung memakai Kalkulator HPP, Generator Nota
                  PDF, Analisis Usaha, dan CuanKit Academy secara gratis tanpa
                  login.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loginDenganGoogle()}
                disabled={authBusy}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                <span>
                  {authBusy ? "Menghubungkan..." : "Masuk dengan Google"}
                </span>
              </button>
            </div>
          </section>

          <section aria-label="Aksi cepat gratis">
            <h2 className="mb-3 font-body text-sm font-semibold text-ink">
              Mulai Langsung (Gratis)
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                href="/kalkulator-hpp#kalkulator"
                className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-surface px-4 py-3.5 shadow-card transition hover:border-forest/40"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                    <Calculator className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-body text-sm font-semibold text-ink">
                      Hitung HPP
                    </span>
                    <span className="block font-body text-xs text-muted">
                      Modal &amp; harga jual produk
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>

              <Link
                href="/generator-nota"
                className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-surface px-4 py-3.5 shadow-card transition hover:border-forest/40"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                    <Receipt className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-body text-sm font-semibold text-ink">
                      Buat Nota PDF
                    </span>
                    <span className="block font-body text-xs text-muted">
                      Cetak &amp; kirim WhatsApp
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>

              <Link
                href="/alat"
                className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-surface px-4 py-3.5 shadow-card transition hover:border-forest/40"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                    <Wallet className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-body text-sm font-semibold text-ink">
                      Lihat Semua Tools
                    </span>
                    <span className="block font-body text-xs text-muted">
                      BEP, Target Cuan, Buku Kas
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>
            </div>
          </section>
        </>
      ) : (
        <>
          {/* Onboarding 5 Langkah untuk Pengguna Baru atau saat Dibuka dari Menu Bantuan */}
          {tampilOnboarding && user && (
            <OnboardingPanduan
              uid={user.uid}
              profile={profile}
              activeBusiness={activeBusiness}
              businessesCount={businesses.length}
              productsCount={productsCloud.length}
              isProActive={isProActive}
              initialStep={
                forceOpenPanduan
                  ? 1
                  : profile?.onboardingStatus === "in_progress"
                  ? businesses.length > 0
                    ? 3
                    : 2
                  : 1
              }
              onStart={handleMulaiOnboarding}
              onSkip={handleLewatiOnboarding}
              onComplete={handleSelesaiOnboarding}
            />
          )}

          {/* Kondisi D.1: Belum Memiliki Profil Usaha (mis. onboarding dilewati) */}
          {!tampilOnboarding && businesses.length === 0 ? (
            <section
              aria-label="Buat profil usaha pertama"
              className="rounded-2xl border border-forest/25 bg-surface p-5 shadow-card sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                      Siapkan Profil Usaha Pertama Anda
                    </h2>
                    <p className="mt-1 max-w-2xl font-body text-xs leading-relaxed text-muted sm:text-sm">
                      Buat profil usaha agar daftar produk, kop nota, dan catatan
                      kas tersimpan terpisah dan rapi untuk bisnis Anda.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setForceOpenPanduan(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-forest/30 bg-forest-soft px-3 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Buka Panduan 5 Langkah</span>
                </button>
              </div>

              <form
                onSubmit={handleBuatUsahaPertama}
                className="mt-5 grid gap-3 sm:grid-cols-3"
              >
                <div>
                  <label
                    htmlFor="dash-nama-usaha"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Nama Usaha *
                  </label>
                  <input
                    id="dash-nama-usaha"
                    type="text"
                    required
                    maxLength={120}
                    value={namaUsahaBaru}
                    onChange={(e) => setNamaUsahaBaru(e.target.value)}
                    placeholder="Misal: Kedai Kopi Nusantara"
                    className="app-input mt-1.5 min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dash-kategori-usaha"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Jenis Usaha
                  </label>
                  <select
                    id="dash-kategori-usaha"
                    value={kategoriUsahaBaru}
                    onChange={(e) => setKategoriUsahaBaru(e.target.value)}
                    className="app-input mt-1.5 min-h-[44px]"
                  >
                    {KATEGORI_USAHA_UMUM.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="dash-wa-usaha"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    No. WhatsApp Usaha (opsional)
                  </label>
                  <input
                    id="dash-wa-usaha"
                    type="tel"
                    maxLength={32}
                    value={waUsahaBaru}
                    onChange={(e) => setWaUsahaBaru(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="app-input mt-1.5 min-h-[44px]"
                  />
                </div>

                {errorUsahaBaru && (
                  <p
                    role="alert"
                    className="sm:col-span-3 font-body text-xs font-medium text-ledger"
                  >
                    {errorUsahaBaru}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1 sm:col-span-3">
                  <button
                    type="submit"
                    disabled={savingUsahaBaru}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {savingUsahaBaru
                        ? "Menyimpan..."
                        : "Buat Profil Usaha & Mulai"}
                    </span>
                  </button>
                  <Link
                    href="/profil-usaha"
                    className="inline-flex min-h-[44px] items-center font-body text-xs font-semibold text-forest hover:underline"
                  >
                    Atur detail lengkap atau impor usaha lama
                  </Link>
                </div>
              </form>
            </section>
          ) : !tampilOnboarding &&
            !loadingProducts &&
            !loadingTx &&
            kondisiOperasional === "usaha_tanpa_produk_transaksi" ? (
            /* Kondisi D.2: Punya Profil Usaha, Belum Ada Produk & Belum Ada Transaksi */
            <>
              <section
                aria-label="Panduan langkah pertama usaha"
                className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6"
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
                  Usaha Siap Dikelola · {activeBusiness?.name}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
                  Apa yang sebaiknya Anda lakukan sekarang?
                </h2>
                <p className="mt-1 font-body text-xs text-muted sm:text-sm">
                  Mulai dari langkah paling sederhana di bawah ini. Ringkasan kas
                  dan aktivitas terbaru akan muncul otomatis setelah Anda
                  mencatat transaksi.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <Link
                    href="/produk?tambah=1"
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-forest/25 bg-forest-soft/50 p-4 transition hover:border-forest"
                  >
                    <div>
                      <p className="font-body text-sm font-semibold text-forest-dark">
                        1. Tambah Produk
                      </p>
                      <p className="mt-0.5 font-body text-xs text-muted">
                        Simpan daftar barang &amp; harga jual
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
                  </Link>

                  <Link
                    href="/kalkulator-hpp#kalkulator"
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-4 transition hover:border-forest/40"
                  >
                    <div>
                      <p className="font-body text-sm font-semibold text-ink">
                        2. Hitung HPP
                      </p>
                      <p className="mt-0.5 font-body text-xs text-muted">
                        Pastikan harga jual tidak merugi
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                  </Link>

                  <Link
                    href={
                      isProActive ? "/buku-kas?jenis=masuk" : "/generator-nota"
                    }
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-4 transition hover:border-forest/40"
                  >
                    <div>
                      <p className="font-body text-sm font-semibold text-ink">
                        {isProActive
                          ? "3. Catat Penjualan"
                          : "3. Buat Nota Pertama"}
                      </p>
                      <p className="mt-0.5 font-body text-xs text-muted">
                        {isProActive
                          ? "Catat pemasukan kas pertama"
                          : "Buat nota PDF penjualan gratis"}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                  </Link>
                </div>
              </section>

              <AksiCepatSection isProActive={isProActive} />
            </>
          ) : !tampilOnboarding &&
            !loadingProducts &&
            !loadingTx &&
            kondisiOperasional === "usaha_ada_produk_tanpa_transaksi" ? (
            /* Kondisi D.3: Punya Profil Usaha + Sudah Punya Produk, Belum Ada Transaksi */
            <>
              <section aria-label="Mulai transaksi pertama">
                <div className="rounded-2xl border border-forest/25 bg-surface p-5 shadow-card sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="max-w-xl">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
                        {activeBusiness?.name} · {productsCloud.length} Produk
                        Terdaftar
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
                        Produk siap! Buat nota atau catat transaksi pertama Anda
                      </h2>
                      <p className="mt-1 font-body text-xs leading-relaxed text-muted sm:text-sm">
                        {isProActive
                          ? "Belum ada pemasukan atau pengeluaran yang dicatat di Buku Kas usaha ini. Begitu Anda mencatat penjualan atau pengeluaran pertama, ringkasan kas akan langsung tampil di sini."
                          : subscriptionInfo.isExpired
                          ? "Produk Anda siap dipakai untuk membuat Nota PDF atau Hitung HPP. Aktifkan kembali CuanKit Pro kapan saja untuk mencatat dan memantau Buku Kas harian."
                          : "Produk Anda sudah siap dipilih di Generator Nota PDF dan Kalkulator HPP secara gratis. Untuk mencatat pemasukan & pengeluaran otomatis per usaha, gunakan CuanKit Pro."}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {isProActive ? (
                        <Link
                          href="/buku-kas?jenis=masuk"
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest"
                        >
                          <ArrowDownLeft className="h-4 w-4" />
                          <span>Catat Penjualan Pertama</span>
                        </Link>
                      ) : (
                        <Link
                          href="/generator-nota"
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest"
                        >
                          <Receipt className="h-4 w-4" />
                          <span>Buat Nota Pertama</span>
                        </Link>
                      )}
                      {!isProActive && (
                        <Link
                          href="/paket"
                          className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-4 font-body text-xs font-semibold text-ink transition hover:border-forest/40 hover:text-forest"
                        >
                          <Crown className="h-4 w-4 text-brass" />
                          <span>Lihat Pro</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <AksiCepatSection isProActive={isProActive} />

              {informasiUsaha.length > 0 && (
                <InformasiPerhatianSection informasiUsaha={informasiUsaha} />
              )}
            </>
          ) : !tampilOnboarding ? (
            /* Kondisi D.4: Pengguna Aktif (Memiliki Transaksi Operasional) */
            <>
              {/* B. Ringkasan Usaha */}
              <section aria-label="Ringkasan Usaha">
                <div className="rounded-2xl bg-forest-dark p-5 text-white shadow-card sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-body text-xs font-medium text-white/80">
                        Ringkasan Usaha · {activeBusiness?.name}
                      </p>
                      <h2 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                        {ringkasanUsaha.labelSelisih} (
                        {ringkasanUsaha.labelPeriode})
                      </h2>
                    </div>

                    {/* Pemilih Periode: Hari Ini / 7 Hari Terakhir / Bulan Ini */}
                    <div
                      role="tablist"
                      aria-label="Periode ringkasan usaha"
                      className="inline-flex flex-wrap rounded-xl bg-white/10 p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={periode === "hari_ini"}
                        onClick={() => setPeriode("hari_ini")}
                        className={`min-h-[38px] rounded-lg px-3 font-body text-xs font-semibold transition ${
                          periode === "hari_ini"
                            ? "bg-white text-forest-dark"
                            : "text-white/85 hover:text-white"
                        }`}
                      >
                        Hari Ini
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={periode === "7_hari"}
                        onClick={() => setPeriode("7_hari")}
                        className={`min-h-[38px] rounded-lg px-3 font-body text-xs font-semibold transition ${
                          periode === "7_hari"
                            ? "bg-white text-forest-dark"
                            : "text-white/85 hover:text-white"
                        }`}
                      >
                        7 Hari Terakhir
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={periode === "bulan_ini"}
                        onClick={() => setPeriode("bulan_ini")}
                        className={`min-h-[38px] rounded-lg px-3 font-body text-xs font-semibold transition ${
                          periode === "bulan_ini"
                            ? "bg-white text-forest-dark"
                            : "text-white/85 hover:text-white"
                        }`}
                      >
                        Bulan Ini
                      </button>
                    </div>
                  </div>

                  {loadingTx ? (
                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 sm:grid-cols-4">
                      <div className="h-12 rounded-lg bg-white/10" />
                      <div className="h-12 rounded-lg bg-white/10" />
                      <div className="h-12 rounded-lg bg-white/10" />
                      <div className="h-12 rounded-lg bg-white/10" />
                    </div>
                  ) : (
                    <>
                      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/15 pt-4 sm:grid-cols-4">
                        <div>
                          <p className="font-body text-xs text-white/75">
                            Total Pemasukan
                          </p>
                          <p className="mt-1 truncate font-mono text-base font-bold tabular-nums text-white sm:text-xl">
                            {formatRupiah(ringkasanUsaha.totalPemasukan)}
                          </p>
                        </div>

                        <div>
                          <p className="font-body text-xs text-white/75">
                            Total Pengeluaran
                          </p>
                          <p className="mt-1 truncate font-mono text-base font-bold tabular-nums text-white sm:text-xl">
                            {formatRupiah(ringkasanUsaha.totalPengeluaran)}
                          </p>
                        </div>

                        <div>
                          <p className="font-body text-xs text-white/75">
                            Selisih Kas (Masuk − Keluar)
                          </p>
                          <p
                            className={`mt-1 truncate font-mono text-base font-bold tabular-nums sm:text-xl ${
                              ringkasanUsaha.selisihKas >= 0
                                ? "text-forest-soft"
                                : "text-red-200"
                            }`}
                          >
                            {ringkasanUsaha.selisihKas > 0 ? "+" : ""}
                            {formatRupiah(ringkasanUsaha.selisihKas)}
                          </p>
                        </div>

                        <div>
                          <p className="font-body text-xs text-white/75">
                            Jumlah Transaksi
                          </p>
                          <p className="mt-1 font-mono text-base font-bold tabular-nums text-white sm:text-xl">
                            {ringkasanUsaha.jumlahTransaksi}
                            <span className="ml-1 font-body text-xs font-normal text-white/75">
                              catatan
                            </span>
                          </p>
                        </div>
                      </div>

                      {ringkasanUsaha.jumlahTransaksi === 0 && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/10 px-3.5 py-2.5">
                          <p className="font-body text-xs text-white/90">
                            Belum ada transaksi pada periode{" "}
                            <span className="font-semibold">
                              {ringkasanUsaha.labelPeriode}
                            </span>
                            . Pilih periode lain atau catat transaksi baru.
                          </p>
                          <Link
                            href="/buku-kas?jenis=masuk"
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white px-3 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest-soft"
                          >
                            <span>Catat Sekarang</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}

                      <p className="mt-4 border-t border-white/10 pt-3 font-body text-[11px] leading-relaxed text-white/75">
                        {ringkasanUsaha.penjelasanSelisih}
                      </p>
                    </>
                  )}
                </div>
              </section>

              {/* C. Aksi Cepat */}
              <AksiCepatSection isProActive={isProActive} />

              {/* D. Aktivitas Terbaru & E. Informasi yang Membutuhkan Perhatian */}
              <div className="grid gap-6 lg:grid-cols-12">
                <section
                  aria-label="Aktivitas Terbaru"
                  className={
                    informasiUsaha.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
                  }
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-body text-sm font-semibold text-ink">
                      Aktivitas Terbaru
                    </h2>
                    <Link
                      href="/buku-kas"
                      className="inline-flex min-h-[36px] items-center gap-1 font-body text-xs font-semibold text-forest hover:underline"
                    >
                      <span>Lihat semua</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="rounded-2xl border border-ink/10 bg-surface shadow-card">
                    {loadingTx ? (
                      <div className="space-y-3 p-4">
                        <div className="h-11 rounded-xl bg-paperDark" />
                        <div className="h-11 rounded-xl bg-paperDark" />
                      </div>
                    ) : (
                      <ul className="divide-y divide-ink/10">
                        {aktivitasTerbaru.map((tx) => {
                          const isMasuk = tx.type === "masuk";
                          return (
                            <li key={tx.id}>
                              <Link
                                href="/buku-kas"
                                className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-3 transition hover:bg-paper"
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
                                    <p className="truncate font-body text-xs text-muted">
                                      {isMasuk ? "Pemasukan" : "Pengeluaran"} ·{" "}
                                      {tx.category} ·{" "}
                                      {formatTanggalPendekID(tx.date)}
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
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </section>

                {informasiUsaha.length > 0 && (
                  <div className="lg:col-span-5">
                    <InformasiPerhatianSection informasiUsaha={informasiUsaha} />
                  </div>
                )}
              </div>
            </>
          ) : null}
        </>
      )}

      {/* F. Rekomendasi Belajar CuanKit Academy (1-2 materi relevan, sekunder) */}
      <section aria-label="Belajar dan Pengembangan Usaha">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-forest" />
            <h2 className="font-body text-sm font-semibold text-ink">
              Belajar dari CuanKit Academy
            </h2>
          </div>
          <Link
            href="/academy"
            className="inline-flex min-h-[34px] items-center gap-1 font-body text-xs font-semibold text-forest hover:underline"
          >
            <span>Lihat semua materi</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div
          className={`grid gap-3 ${
            daftarRekomendasiAcademy.length > 1 ? "sm:grid-cols-2" : ""
          }`}
        >
          {daftarRekomendasiAcademy.map((rek) => (
            <Link
              key={rek.lessonId}
              href={rek.href}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-ink/10 bg-paperDark/60 p-4 transition hover:border-forest/40 hover:bg-surface"
            >
              <div>
                <p className="font-body text-xs text-muted">
                  {rek.trackTitle} · {rek.durationMinutes} menit
                </p>
                <h3 className="mt-0.5 font-display text-base font-semibold text-ink">
                  {rek.title}
                </h3>
                <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                  {rek.alasan}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-body text-xs font-semibold text-forest">
                <span>Baca Materi</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function AksiCepatSection({ isProActive }: { isProActive: boolean }) {
  return (
    <section aria-label="Aksi Cepat">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-body text-sm font-semibold text-ink">Aksi Cepat</h2>
        <Link
          href="/generator-nota"
          className="font-body text-xs font-semibold text-forest hover:underline"
        >
          Buat Nota PDF Gratis
        </Link>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        <Link
          href="/buku-kas?jenis=masuk"
          className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl bg-forest-dark px-4 py-3 text-white shadow-card transition hover:bg-forest active:scale-[0.99]"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
            <span className="text-left">
              <span className="block font-body text-sm font-semibold">
                Catat Penjualan
              </span>
              <span className="block font-body text-[11px] text-white/80">
                {isProActive ? "Pemasukan kas" : "Buku Kas · Pro"}
              </span>
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-white/80" />
        </Link>

        <Link
          href="/buku-kas?jenis=keluar"
          className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-surface px-4 py-3 text-ink shadow-card transition hover:border-ledger/40 active:scale-[0.99]"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ledger/10 text-ledger">
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <span className="text-left">
              <span className="block font-body text-sm font-semibold">
                Catat Pengeluaran
              </span>
              <span className="block font-body text-[11px] text-muted">
                {isProActive ? "Belanja & biaya" : "Buku Kas · Pro"}
              </span>
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
        </Link>

        <Link
          href="/produk?tambah=1"
          className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border border-forest/30 bg-forest-soft px-4 py-3 text-forest-dark shadow-card transition hover:border-forest active:scale-[0.99]"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-forest">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-left">
              <span className="block font-body text-sm font-semibold">
                Tambah Produk
              </span>
              <span className="block font-body text-[11px] text-forest-dark/80">
                Nama, HPP &amp; harga jual
              </span>
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
        </Link>
      </div>
    </section>
  );
}

function InformasiPerhatianSection({
  informasiUsaha,
}: {
  informasiUsaha: ReturnType<typeof susunInformasiUsahaDashboard>;
}) {
  return (
    <section aria-label="Informasi yang membutuhkan perhatian">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-body text-sm font-semibold text-ink">
          Perlu Perhatian
        </h2>
      </div>

      <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-surface shadow-card">
        {informasiUsaha.map((info) => {
          const Icon =
            info.jenis === "stok"
              ? info.tingkat === "penting"
                ? AlertTriangle
                : Boxes
              : info.jenis === "piutang" || info.jenis === "utang"
              ? HandCoins
              : Package;
          const warnaIkon =
            info.tingkat === "penting"
              ? "bg-ledger/10 text-ledger"
              : info.tingkat === "perhatian"
              ? "bg-brass-soft text-brass"
              : "bg-forest-soft text-forest";

          return (
            <li key={info.id}>
              <Link
                href={info.href}
                className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-paper"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${warnaIkon}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-body text-sm font-semibold text-ink">
                      {info.judul}
                    </p>
                    <p className="mt-0.5 line-clamp-2 font-body text-xs text-muted">
                      {info.detail}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-body text-xs font-semibold text-forest">
                  <span>{info.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
