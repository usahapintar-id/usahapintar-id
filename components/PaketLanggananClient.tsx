"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CreditCard,
  Download,
  FileSpreadsheet,
  Info,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Package,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import AdminLanggananPanel from "@/components/AdminLanggananPanel";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import UserAvatar from "@/components/UserAvatar";
import { buatSnapshotBackupUsaha, unduhFileBackupJSON } from "@/lib/backupData";
import { bacaTransaksiLokalKas, type CashTransactionRecord } from "@/lib/bukuKas";
import { db } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";
import {
  bacaKatalogLokal,
  type CatalogProductRecord,
  type CatalogStoreRecord,
} from "@/lib/katalog";
import { kompresLogoGambar, type InvoiceRecord } from "@/lib/nota";
import {
  cekAksesFitur,
  DAFTAR_FITUR_PAKET,
  formatTanggalLanggananID,
  HARGA_PREMIUM_BULANAN,
  HARGA_PREMIUM_TAHUNAN,
  HEMAT_TAHUNAN,
  METODE_PEMBAYARAN_INDONESIA,
  type CheckoutIntentResponse,
  type MetodeBayarLangganan,
  type SiklusLangganan,
} from "@/lib/paket";
import { mailtoKontak } from "@/lib/situs";
import { bacaResepLokal, type ProductionRecipeRecord } from "@/lib/skalaProduksi";
import { bacaStokLokal, type InventoryItemRecord, type StockLogRecord } from "@/lib/stok";
import {
  bacaUtangLokal,
  type DebtPaymentRecord,
  type DebtRecord,
} from "@/lib/utangPiutang";

export default function PaketLanggananClient() {
  const {
    user,
    profile,
    activeBusiness,
    effectivePlan,
    subscriptionInfo,
    isAdmin,
    authReady,
    profileLoading,
    authBusy,
    loginDenganGoogle,
    logout,
    simpanProfilToko,
  } = useFirebaseAuth();

  const [siklus, setSiklus] = useState<SiklusLangganan>("bulanan");
  const [metodeBayar, setMetodeBayar] = useState<MetodeBayarLangganan>("qris");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutInfo, setCheckoutInfo] = useState<CheckoutIntentResponse | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [backupBusy, setBackupBusy] = useState(false);
  const [backupStatus, setBackupStatus] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessLogoData, setBusinessLogoData] = useState("");
  const [savingProfil, setSavingProfil] = useState(false);
  const [pesanProfil, setPesanProfil] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || "");
    setBusinessName(profile.businessName || "");
    setBusinessPhone(profile.businessPhone || "");
    setBusinessAddress(profile.businessAddress || "");
    setBusinessLogoData(profile.businessLogoData || "");
  }, [profile]);

  const plan = effectivePlan;
  const bolehBackup = cekAksesFitur(plan, "backup_data");

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPesanProfil(null);
    try {
      const dataUrl = await kompresLogoGambar(file);
      setBusinessLogoData(dataUrl);
    } catch (err) {
      setPesanProfil({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal memproses gambar logo.",
      });
    }
  }

  async function handleSimpanProfil(e: React.FormEvent) {
    e.preventDefault();
    setPesanProfil(null);
    setSavingProfil(true);
    try {
      await simpanProfilToko({
        displayName,
        businessName,
        businessPhone,
        businessAddress,
        businessLogoData,
      });
      setPesanProfil({
        tipe: "sukses",
        teks: "Identitas usaha berhasil disimpan ke akun Anda dan otomatis terisi saat membuat nota baru.",
      });
    } catch (err) {
      setPesanProfil({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan profil usaha.",
      });
    } finally {
      setSavingProfil(false);
    }
  }

  async function handleAktifkanPro() {
    setCheckoutBusy(true);
    setCheckoutError(null);
    setCheckoutInfo(null);
    try {
      const res = await fetch("/api/pembayaran/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemTipe: "pro",
          itemId: `cuankit-pro-${siklus}`,
          siklus,
          metode: metodeBayar,
          email: user?.email || undefined,
        }),
      });
      const data = (await res.json()) as CheckoutIntentResponse & { error?: string };
      if (!res.ok) {
        setCheckoutError(data.error || "Gagal memulai proses aktivasi Pro.");
        return;
      }
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }
      setCheckoutInfo(data);
    } catch {
      setCheckoutError("Gagal terhubung ke layanan pembayaran.");
    } finally {
      setCheckoutBusy(false);
    }
  }

  async function sorotDanAktifkanPro() {
    document
      .getElementById("checkout-pro-panel")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    await handleAktifkanPro();
  }

  async function handleUnduhBackupData() {
    if (!bolehBackup) return;
    setBackupBusy(true);
    setBackupStatus(null);
    try {
      if (user && user.emailVerified) {
        if (!activeBusiness?.id) {
          setBackupStatus({
            tipe: "error",
            teks: "Pilih atau buat profil usaha aktif di halaman Profil Usaha terlebih dahulu sebelum mengunduh backup data cloud.",
          });
          return;
        }
        const activeBizId = activeBusiness.id;
        const [
          txSnap,
          invSnap,
          stokSnap,
          logSnap,
          debtSnap,
          paySnap,
          resepSnap,
          storeSnap,
          prodSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, "transactions"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(500))),
          getDocs(query(collection(db, "invoices"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(500))),
          getDocs(query(collection(db, "inventory"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(500))),
          getDocs(query(collection(db, "stockLogs"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(500))),
          getDocs(query(collection(db, "debts"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(500))),
          getDocs(query(collection(db, "debtPayments"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(500))),
          getDocs(query(collection(db, "productionRecipes"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(200))),
          getDocs(query(collection(db, "catalogStores"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(5))),
          getDocs(query(collection(db, "catalogProducts"), where("ownerId", "==", user.uid), where("businessId", "==", activeBizId), limit(300))),
        ]);

        const firstStore = storeSnap.docs[0];
        const snapshot = buatSnapshotBackupUsaha({
          sumberData: "cloud",
          namaUsaha: activeBusiness.name || profile?.businessName || profile?.displayName || "Usaha UMKM",
          email: user.email || "",
          usahaAktif: {
            id: activeBusiness.id,
            name: activeBusiness.name,
            category: activeBusiness.category,
          },
          transaksiKas: txSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CashTransactionRecord, "id">),
          })),
          nota: invSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InvoiceRecord, "id">),
          })),
          barangStok: stokSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InventoryItemRecord, "id">),
          })),
          mutasiStok: logSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StockLogRecord, "id">),
          })),
          utangPiutang: debtSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DebtRecord, "id">),
          })),
          cicilanUtang: paySnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DebtPaymentRecord, "id">),
          })),
          resepProduksi: resepSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProductionRecipeRecord, "id">),
          })),
          katalogToko: firstStore
            ? ({
                id: firstStore.id,
                ...(firstStore.data() as Omit<CatalogStoreRecord, "id">),
              } as CatalogStoreRecord)
            : null,
          katalogProduk: prodSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CatalogProductRecord, "id">),
          })),
        });
        const namaFile = unduhFileBackupJSON(snapshot);
        setBackupStatus({
          tipe: "sukses",
          teks: `File backup ${namaFile} untuk usaha "${activeBusiness.name}" berhasil diunduh (${snapshot.ringkasan.transaksiKas} kas, ${snapshot.ringkasan.nota} nota, ${snapshot.ringkasan.barangStok} stok, ${snapshot.ringkasan.katalogProduk} produk katalog).`,
        });
      } else {
        const lokalStok = bacaStokLokal();
        const lokalUtang = bacaUtangLokal();
        const lokalKatalog = bacaKatalogLokal();
        const snapshot = buatSnapshotBackupUsaha({
          sumberData: "lokal",
          namaUsaha: businessName || "Usaha UMKM",
          email: user?.email || "",
          transaksiKas: bacaTransaksiLokalKas(),
          nota: [],
          barangStok: lokalStok.items,
          mutasiStok: lokalStok.logs,
          utangPiutang: lokalUtang.debts,
          cicilanUtang: lokalUtang.payments,
          resepProduksi: bacaResepLokal(),
          katalogToko: lokalKatalog.store,
          katalogProduk: lokalKatalog.products,
        });
        const namaFile = unduhFileBackupJSON(snapshot);
        setBackupStatus({
          tipe: "sukses",
          teks: `File backup lokal ${namaFile} berhasil diunduh.`,
        });
      }
    } catch (err) {
      setBackupStatus({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal membuat file cadangan data.",
      });
    } finally {
      setBackupBusy(false);
    }
  }

  const hargaTampil =
    siklus === "bulanan" ? HARGA_PREMIUM_BULANAN : HARGA_PREMIUM_TAHUNAN;
  const labelMetode =
    METODE_PEMBAYARAN_INDONESIA.find((m) => m.id === metodeBayar)?.label || "QRIS";

  return (
    <div className="space-y-8">
      {/* 1. Status Akun & Profil Usaha Default */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
        {!authReady ? (
          <div className="h-24 animate-pulse rounded-xl bg-paperDark" />
        ) : !user ? (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Akun &amp; Sinkronisasi Cloud</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
                  Masuk untuk menyimpan identitas toko &amp; riwayat usaha
                </h2>
                <p className="mt-2 font-body text-sm leading-relaxed text-muted">
                  Semua kalkulator tetap bisa langsung dipakai tanpa login. Dengan akun Google, data nota, buku kas, stok, dan profil toko tersimpan aman di cloud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loginDenganGoogle()}
                disabled={authBusy}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 py-3 font-body text-sm font-semibold text-white shadow-sm transition hover:bg-forest disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                <span>{authBusy ? "Menghubungkan..." : "Masuk dengan Google"}</span>
              </button>
            </div>
            <AuthErrorAlert />
          </div>
        ) : (
          <div className="space-y-6">
            <AuthErrorAlert />
            <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3.5">
                <UserAvatar
                  photoURL={profile?.photoURL || user.photoURL}
                  nama={profile?.displayName || user.displayName || "Pemilik Usaha"}
                  size="lg"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono text-xs font-semibold text-forest">
                      Status Akun: {plan === "premium" ? "Pro" : "Gratis"}
                    </span>
                    {profileLoading && (
                      <span className="font-body text-[11px] text-muted">
                        · Memuat profil...
                      </span>
                    )}
                  </div>
                  <h2 className="mt-0.5 truncate font-display text-xl font-bold text-ink">
                    {profile?.displayName || user.displayName || "Pemilik Usaha"}
                  </h2>
                  <p className="truncate font-body text-xs text-muted">
                    {profile?.email || user.email}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">
                    UID: {user.uid.slice(0, 12)}...
                  </p>
                  {subscriptionInfo.isProActive ? (
                    <p className="mt-1 font-body text-[11px] text-forest">
                      Aktif: {formatTanggalLanggananID(subscriptionInfo.startAtMs)} –{" "}
                      {subscriptionInfo.endAtMs !== null
                        ? `${formatTanggalLanggananID(subscriptionInfo.endAtMs)} (${subscriptionInfo.sisaHari ?? 0} hari tersisa)`
                        : "Aktif"}
                    </p>
                  ) : subscriptionInfo.isExpired ? (
                    <p className="mt-1 font-body text-[11px] text-ledger">
                      Masa aktif Pro berakhir ({formatTanggalLanggananID(subscriptionInfo.endAtMs)}). Akses akun otomatis kembali ke Gratis.
                    </p>
                  ) : (
                    <p className="mt-1 font-body text-[11px] text-muted">
                      Status paket dikelola oleh sistem &amp; tidak berubah otomatis.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-ink/10 bg-paper px-4 py-2.5">
                  <p className="font-body text-[11px] text-muted">
                    Hak Akses Paket
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                    {plan === "premium"
                      ? "Seluruh Fitur Pro Aktif"
                      : "4 Fitur Gratis Aktif"}
                  </p>
                  <p className="mt-0.5 font-body text-[11px] text-muted">
                    {plan === "premium"
                      ? "Buku Kas, Riwayat Nota, Stok, Katalog & Laporan"
                      : "HPP, Analisis Usaha, Artikel & Cetak/PDF Nota"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void logout()}
                  disabled={authBusy}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3.5 font-body text-xs font-semibold text-ink transition hover:border-ledger/40 hover:text-ledger disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/profil-usaha"
                className="flex items-center justify-between rounded-xl border border-forest/25 bg-forest-soft/50 px-4 py-3 transition hover:border-forest hover:bg-forest-soft"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-white">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-body text-xs font-semibold text-ink">
                      Kelola Multi-Usaha
                    </p>
                    <p className="truncate font-body text-[11px] text-muted">
                      Buat, ubah &amp; pindah usaha aktif
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
              </Link>

              <Link
                href="/produk"
                className="flex items-center justify-between rounded-xl border border-ink/15 bg-paper px-4 py-3 transition hover:border-forest/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
                    <Package className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-body text-xs font-semibold text-ink">
                      Pusat Data Produk
                    </p>
                    <p className="truncate font-body text-[11px] text-muted">
                      Master produk, HPP &amp; harga jual
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            </div>

            <form onSubmit={handleSimpanProfil} className="space-y-5">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-forest" />
                <h3 className="font-display text-lg font-semibold text-ink">
                  Identitas Toko Default
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profil-nama-pemilik"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Nama Pemilik / Akun
                  </label>
                  <input
                    id="profil-nama-pemilik"
                    type="text"
                    maxLength={100}
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Misal: Budi Santoso"
                    className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profil-nama-toko"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Nama Toko / Usaha
                  </label>
                  <input
                    id="profil-nama-toko"
                    type="text"
                    maxLength={120}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Misal: Warung Mbak Sari"
                    className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profil-telp-toko"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Nomor WhatsApp / Telepon Toko
                  </label>
                  <input
                    id="profil-telp-toko"
                    type="tel"
                    maxLength={32}
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    placeholder="Misal: 081234567890"
                    className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profil-alamat-toko"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Alamat Toko
                  </label>
                  <input
                    id="profil-alamat-toko"
                    type="text"
                    maxLength={240}
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    placeholder="Misal: Jl. Merdeka No. 14, Bandung"
                    className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-ink/15 bg-paper">
                  {businessLogoData ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={businessLogoData}
                      alt="Logo toko"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Building2 className="h-6 w-6 text-muted" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="profil-upload-logo"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:bg-paperDark"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Unggah Logo Toko</span>
                  </label>
                  <input
                    id="profil-upload-logo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleLogoChange(e)}
                    className="sr-only"
                  />
                  {businessLogoData && (
                    <button
                      type="button"
                      onClick={() => setBusinessLogoData("")}
                      className="ml-2 inline-flex items-center gap-1 font-body text-xs font-medium text-ledger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus logo</span>
                    </button>
                  )}
                  <p className="font-body text-[11px] text-muted">
                    PNG, JPG, atau WebP — otomatis dikompres agar ringan di PDF.
                  </p>
                </div>
              </div>

              {pesanProfil && (
                <p
                  role={pesanProfil.tipe === "error" ? "alert" : "status"}
                  className={`rounded-xl px-4 py-2.5 font-body text-xs font-medium ${
                    pesanProfil.tipe === "error"
                      ? "border border-ledger/20 bg-ledger/5 text-ledger"
                      : "border border-forest/20 bg-forest-soft text-forest"
                  }`}
                >
                  {pesanProfil.teks}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={savingProfil}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-sm font-semibold text-white shadow-sm transition hover:bg-forest disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {savingProfil ? "Menyimpan..." : "Simpan Identitas Toko"}
                  </span>
                </button>
                <Link
                  href="/generator-nota"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-4 py-2.5 font-body text-sm font-semibold text-ink transition hover:bg-paperDark"
                >
                  <span>Buka Generator Nota</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* 2. Perbandingan Paket Gratis vs CuanKit Pro */}
      <section aria-label="Paket CuanKit">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-forest">
              CuanKit 2.0
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Mulai gratis, upgrade ke Pro saat usaha berkembang
            </h2>
          </div>

          <div
            role="group"
            aria-label="Pilih siklus tagihan"
            className="inline-flex rounded-xl border border-ink/10 bg-paperDark/80 p-1"
          >
            <button
              type="button"
              onClick={() => setSiklus("bulanan")}
              className={`min-h-[38px] rounded-lg px-3.5 font-body text-xs font-semibold transition ${
                siklus === "bulanan"
                  ? "bg-surface text-forest-dark shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setSiklus("tahunan")}
              className={`min-h-[38px] rounded-lg px-3.5 font-body text-xs font-semibold transition ${
                siklus === "tahunan"
                  ? "bg-surface text-forest-dark shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Tahunan (Hemat {formatRupiah(HEMAT_TAHUNAN)})
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Paket Gratis */}
          <div className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-ink">
                  CuanKit Gratis
                </h3>
                {plan === "gratis" && (
                  <span className="font-mono text-xs font-semibold text-forest">
                    Paket Aktif
                  </span>
                )}
              </div>
              <p className="mt-2 font-body text-sm text-muted">
                Kalkulator HPP &amp; BEP, Analisis Usaha, Artikel &amp; Panduan, serta membuat, mencetak, dan mengunduh PDF nota tanpa batas.
              </p>
              <div className="mt-5 border-y border-ink/10 py-4">
                <p className="font-mono text-3xl font-bold tabular-nums text-ink">
                  Rp 0
                  <span className="ml-1.5 font-body text-xs font-normal text-muted">
                    / selamanya
                  </span>
                </p>
              </div>

              <ul className="mt-5 space-y-3">
                {DAFTAR_FITUR_PAKET.map((f) => (
                  <li key={f.id} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        f.tersediaGratis ? "text-forest" : "text-muted/40"
                      }`}
                    />
                    <div>
                      <span
                        className={`font-body font-medium ${
                          f.tersediaGratis ? "text-ink" : "text-muted line-through"
                        }`}
                      >
                        {f.nama}
                      </span>
                      <p className="font-mono text-xs text-muted">{f.gratis}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 pt-4">
              <Link
                href="/kalkulator-hpp#kalkulator"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-forest bg-forest-soft px-4 py-3 font-body text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
              >
                <span>Gunakan Fitur Gratis Sekarang</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Paket Pro */}
          <div
            id="checkout-pro-panel"
            className="flex flex-col justify-between rounded-2xl border border-forest/40 bg-surface p-6 shadow-card sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-ink">
                  CuanKit Pro
                </h3>
                <span className="font-mono text-xs font-semibold text-forest">
                  {plan === "premium" ? "Paket Aktif" : "Rekomendasi UMKM"}
                </span>
              </div>
              <p className="mt-2 font-body text-sm text-muted">
                Buku Kas lengkap, simpan riwayat nota &amp; transaksi cloud, Manajemen Stok, Katalog Digital, Laporan Keuangan, ekspor CSV, dan backup data.
              </p>
              <div className="mt-5 border-y border-ink/10 py-4">
                <p className="font-mono text-3xl font-bold tabular-nums text-ink">
                  {formatRupiah(hargaTampil)}
                  <span className="ml-1.5 font-body text-xs font-normal text-muted">
                    / {siklus === "bulanan" ? "bulan" : "tahun"}
                  </span>
                </p>
                {siklus === "tahunan" && (
                  <p className="mt-1 font-mono text-xs text-forest">
                    Setara {formatRupiah(Math.round(HARGA_PREMIUM_TAHUNAN / 12))} / bulan · Hemat 2 bulan
                  </p>
                )}
              </div>

              <ul className="mt-5 space-y-3">
                {DAFTAR_FITUR_PAKET.map((f) => (
                  <li key={f.id} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <div>
                      <span className="font-body font-medium text-ink">
                        {f.nama}
                      </span>
                      <p className="font-mono text-xs text-forest">{f.premium}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-3 border-t border-ink/10 pt-5">
              <div>
                <p className="font-body text-xs font-semibold text-ink">
                  Pilih Metode Pembayaran
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {METODE_PEMBAYARAN_INDONESIA.map((m) => {
                    const aktif = metodeBayar === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetodeBayar(m.id)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          aktif
                            ? "border-forest bg-forest-soft"
                            : "border-ink/10 bg-paper hover:border-forest/30"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-body text-xs font-semibold text-ink">
                          <CreditCard className="h-3.5 w-3.5 text-forest" />
                          <span>{m.label}</span>
                        </div>
                        <p className="mt-0.5 font-body text-[11px] text-muted">
                          {m.contoh}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={checkoutBusy}
                onClick={() => void handleAktifkanPro()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-forest-dark px-4 py-3 font-body text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-50"
              >
                <span>
                  {checkoutBusy
                    ? "Memeriksa Jalur Pembayaran..."
                    : `Aktifkan CuanKit Pro (${labelMetode})`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {checkoutError && (
                <p
                  role="alert"
                  className="rounded-xl border border-ledger/20 bg-ledger/5 px-3.5 py-2.5 font-body text-xs text-ledger"
                >
                  {checkoutError}
                </p>
              )}

              {checkoutInfo && (
                <div
                  role="status"
                  className="space-y-2.5 rounded-xl border border-forest/25 bg-forest-soft p-4"
                >
                  <div className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <div className="font-body text-xs leading-relaxed text-ink">
                      <p className="font-semibold">
                        {checkoutInfo.itemNama} ·{" "}
                        <span className="font-mono tabular-nums">
                          {formatRupiah(checkoutInfo.nominal)}
                        </span>
                      </p>
                      <p className="mt-0.5 text-muted">{checkoutInfo.pesan}</p>
                    </div>
                  </div>
                  <a
                    href={mailtoKontak(
                      `Aktivasi CuanKit Pro (${siklus}, ${labelMetode}) - ${user?.email || "UMKM"}`
                    )}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest-dark"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Kirim Permintaan Aktivasi Resmi</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Fitur Pro: Backup Data Usaha (.JSON) */}
      <section
        aria-label="Backup Data Usaha"
        className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-forest">
              {bolehBackup ? (
                <Download className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>Fitur CuanKit Pro · Cadangan Data</span>
            </div>
            <h3 className="mt-1 font-display text-lg font-semibold text-ink">
              Backup Seluruh Data Usaha (.JSON)
            </h3>
            <p className="mt-1 font-body text-xs leading-relaxed text-muted">
              Simpan salinan lengkap buku kas, nota, daftar stok, mutasi, utang-piutang, resep produksi, dan katalog digital
              {activeBusiness ? ` khusus untuk usaha aktif "${activeBusiness.name}"` : ""} ke perangkat Anda.
            </p>
          </div>

          {bolehBackup ? (
            <button
              type="button"
              disabled={backupBusy}
              onClick={() => void handleUnduhBackupData()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-5 py-2.5 font-body text-xs font-semibold text-white transition hover:bg-forest-dark disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>{backupBusy ? "Menyiapkan..." : "Unduh Backup (.JSON)"}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={checkoutBusy}
              onClick={() => void sorotDanAktifkanPro()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-forest bg-forest-soft px-4 py-2.5 font-body text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
            >
              <Lock className="h-4 w-4" />
              <span>Tersedia di CuanKit Pro</span>
            </button>
          )}
        </div>

        {backupStatus && (
          <p
            role={backupStatus.tipe === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl px-4 py-2.5 font-body text-xs font-medium ${
              backupStatus.tipe === "error"
                ? "border border-ledger/20 bg-ledger/5 text-ledger"
                : "border border-forest/20 bg-forest-soft text-forest"
            }`}
          >
            {backupStatus.teks}
          </p>
        )}
      </section>

      {/* 4. Pintasan Produk Digital & Halaman Terkait */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/produk-digital"
          className="flex items-center justify-between rounded-2xl border border-forest/30 bg-forest-soft/50 p-4 transition hover:border-forest"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-white">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-ink">
                Produk Digital
              </p>
              <p className="font-body text-xs text-muted">
                Template HPP &amp; pembukuan
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-forest" />
        </Link>

        <Link
          href="/usaha-saya"
          className="flex items-center justify-between rounded-2xl border border-ink/10 bg-surface p-4 transition hover:border-forest/30"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-ink">
                Usaha Saya
              </p>
              <p className="font-body text-xs text-muted">
                Catatan HPP &amp; target tersimpan
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>

        <Link
          href="/artikel"
          className="flex items-center justify-between rounded-2xl border border-ink/10 bg-surface p-4 transition hover:border-forest/30"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-ink">
                Edukasi UMKM
              </p>
              <p className="font-body text-xs text-muted">
                Panduan HPP, harga jual &amp; usaha
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
      </div>

      {/* 5. Panel Admin Manual (khusus akun admin terverifikasi) */}
      {isAdmin && <AdminLanggananPanel />}

      <p className="font-body text-xs text-muted">
        Catatan paket: Kalkulator HPP, Analisis Usaha, Artikel, dan Generator Nota (buat, hitung total, cetak, dan unduh PDF) selalu gratis tanpa batas. Fitur Buku Kas lengkap, riwayat nota cloud, Manajemen Stok, Katalog Digital, dan Laporan Keuangan tersedia di CuanKit Pro; data lama Anda tetap tersimpan aman apabila masa aktif Pro berakhir.
      </p>
    </div>
  );
}
