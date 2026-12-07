"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Database,
  Layers,
  LogIn,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  Power,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import { DAFTAR_KESIAPAN_INTEGRASI } from "@/lib/integrasiUsaha";
import {
  auditDataLamaLengkapFirestore,
  jalankanMigrasiBertahapFirestore,
  muatRiwayatMigrasiFirestore,
  type LaporanAuditMigrasi,
  type MigrationLogRecord,
} from "@/lib/migrasiUsaha";
import { kompresLogoGambar } from "@/lib/nota";
import {
  buatProfilUsahaFirestore,
  cekProdukTerkaitUsahaFirestore,
  hapusProfilUsahaFirestore,
  KATEGORI_USAHA_UMUM,
  perbaruiProfilUsahaFirestore,
  ubahStatusAktifProfilUsahaFirestore,
  type BusinessProfileInput,
  type BusinessProfileRecord,
} from "@/lib/profilUsaha";

const FORM_KOSONG: BusinessProfileInput = {
  name: "",
  category: "Kuliner & Minuman",
  description: "",
  address: "",
  phone: "",
  logoData: "",
  startedAt: "",
  isActive: true,
};

export default function ProfilUsahaManager() {
  const {
    user,
    profile,
    businesses,
    activeBusiness,
    businessesLoading,
    authReady,
    authBusy,
    loginDenganGoogle,
    switchActiveBusiness,
    imporUsahaDariAkunLama,
  } = useFirebaseAuth();

  const [modeForm, setModeForm] = useState<"tertutup" | "tambah" | "edit">("tertutup");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BusinessProfileInput>(FORM_KOSONG);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [importingLegacy, setImportingLegacy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const [deleteDialog, setDeleteDialog] = useState<{
    business: BusinessProfileRecord;
    productCount: number;
    checking: boolean;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [laporanAudit, setLaporanAudit] = useState<LaporanAuditMigrasi | null>(null);
  const [auditingLegacy, setAuditingLegacy] = useState(false);
  const [riwayatMigrasi, setRiwayatMigrasi] = useState<MigrationLogRecord[]>([]);
  const [migratingLegacy, setMigratingLegacy] = useState(false);
  const [targetMigrationBizId, setTargetMigrationBizId] = useState<string>("");
  const [konfirmasiManualMigrasi, setKonfirmasiManualMigrasi] = useState(false);
  const [migrationFeedback, setMigrationFeedback] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  // Jika pengguna baru belum memiliki profil usaha sama sekali, tampilkan form pembuatan sederhana otomatis
  useEffect(() => {
    if (
      authReady &&
      user &&
      user.emailVerified &&
      !businessesLoading &&
      businesses.length === 0 &&
      modeForm === "tertutup"
    ) {
      setModeForm("tambah");
      setEditingId(null);
      setForm({
        ...FORM_KOSONG,
        name: profile?.businessName || "",
        phone: profile?.businessPhone || "",
        address: profile?.businessAddress || "",
        logoData: profile?.businessLogoData || "",
      });
    }
  }, [authReady, user, businessesLoading, businesses.length, modeForm, profile]);

  function bukaFormTambah() {
    setModeForm("tambah");
    setEditingId(null);
    setForm(FORM_KOSONG);
    setFeedback(null);
  }

  function bukaFormEdit(biz: BusinessProfileRecord) {
    setModeForm("edit");
    setEditingId(biz.id);
    setForm({
      name: biz.name,
      category: biz.category,
      description: biz.description,
      address: biz.address,
      phone: biz.phone,
      logoData: biz.logoData,
      startedAt: biz.startedAt,
      isActive: biz.isActive,
    });
    setFeedback(null);
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const dataUrl = await kompresLogoGambar(file);
      setForm((prev) => ({ ...prev, logoData: dataUrl }));
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal memproses logo usaha.",
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);
    setSaving(true);
    try {
      if (modeForm === "edit" && editingId) {
        await perbaruiProfilUsahaFirestore({
          uid: user.uid,
          businessId: editingId,
          input: form,
          isCurrentActive: activeBusiness?.id === editingId,
        });
        setFeedback({
          tipe: "sukses",
          teks: `Profil usaha "${form.name.trim()}" berhasil diperbarui.`,
        });
        setModeForm("tertutup");
        setEditingId(null);
      } else {
        await buatProfilUsahaFirestore({
          uid: user.uid,
          input: form,
          setSebagaiAktif: true,
        });
        setFeedback({
          tipe: "sukses",
          teks: `Profil usaha "${form.name.trim()}" berhasil dibuat dan ditetapkan sebagai usaha aktif.`,
        });
        setModeForm("tertutup");
        setForm(FORM_KOSONG);
      }
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menyimpan profil usaha.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSwitchAktif(biz: BusinessProfileRecord) {
    setBusyId(biz.id);
    setFeedback(null);
    try {
      await switchActiveBusiness(biz);
      setFeedback({
        tipe: "sukses",
        teks: `Berpindah ke usaha aktif "${biz.name}". Pilihan ini tersimpan otomatis di akun Anda.`,
      });
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal mengganti usaha aktif.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleStatusAktif(biz: BusinessProfileRecord) {
    setBusyId(biz.id);
    setFeedback(null);
    try {
      await ubahStatusAktifProfilUsahaFirestore(biz.id, !biz.isActive);
      setFeedback({
        tipe: "sukses",
        teks: !biz.isActive
          ? `Usaha "${biz.name}" diaktifkan kembali.`
          : `Usaha "${biz.name}" ditandai nonaktif. Seluruh data produknya tetap tersimpan aman.`,
      });
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal mengubah status usaha.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function bukaKonfirmasiHapus(biz: BusinessProfileRecord) {
    if (!user) return;
    setFeedback(null);
    setDeleteDialog({
      business: biz,
      productCount: 0,
      checking: true,
    });
    try {
      const count = await cekProdukTerkaitUsahaFirestore(user.uid, biz.id);
      setDeleteDialog({
        business: biz,
        productCount: count,
        checking: false,
      });
    } catch {
      setDeleteDialog({
        business: biz,
        productCount: 0,
        checking: false,
      });
    }
  }

  async function handleKonfirmasiHapus() {
    if (!user || !deleteDialog) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await hapusProfilUsahaFirestore({
        uid: user.uid,
        businessId: deleteDialog.business.id,
        remainingBusinesses: businesses,
        activeBusinessId: activeBusiness?.id,
      });
      setFeedback({
        tipe: "sukses",
        teks: `Profil usaha "${deleteDialog.business.name}" telah dihapus dengan aman.`,
      });
      setDeleteDialog(null);
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menghapus profil usaha.",
      });
    } finally {
      setDeleting(false);
    }
  }

  async function handleImporProfilLama() {
    setImportingLegacy(true);
    setFeedback(null);
    try {
      const createdId = await imporUsahaDariAkunLama();
      if (createdId) {
        setModeForm("tertutup");
        setFeedback({
          tipe: "sukses",
          teks: "Identitas usaha sebelumnya berhasil diimpor sebagai Profil Usaha utama tanpa menghapus data lama.",
        });
      }
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal mengimpor identitas usaha lama.",
      });
    } finally {
      setImportingLegacy(false);
    }
  }

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || businessesLoading) return;
    let active = true;
    setAuditingLegacy(true);
    Promise.all([
      auditDataLamaLengkapFirestore(user.uid, businesses),
      muatRiwayatMigrasiFirestore(user.uid),
    ])
      .then(([laporan, logs]) => {
        if (!active) return;
        setLaporanAudit(laporan);
        setRiwayatMigrasi(logs);
      })
      .finally(() => {
        if (active) setAuditingLegacy(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, businessesLoading, businesses]);

  async function handleAuditDataLama() {
    if (!user) return;
    setAuditingLegacy(true);
    setMigrationFeedback(null);
    try {
      const [laporan, logs] = await Promise.all([
        auditDataLamaLengkapFirestore(user.uid, businesses),
        muatRiwayatMigrasiFirestore(user.uid),
      ]);
      setLaporanAudit(laporan);
      setRiwayatMigrasi(logs);
    } finally {
      setAuditingLegacy(false);
    }
  }

  async function handleJalankanMigrasi(mode: "auto_single" | "manual_multi") {
    if (!user) return;
    setMigrationFeedback(null);

    const targetBiz =
      mode === "auto_single"
        ? businesses[0]
        : businesses.find((b) => b.id === targetMigrationBizId);

    if (!targetBiz) {
      setMigrationFeedback({
        tipe: "error",
        teks: "Pilih profil usaha tujuan migrasi terlebih dahulu.",
      });
      return;
    }

    if (mode === "manual_multi" && !konfirmasiManualMigrasi) {
      setMigrationFeedback({
        tipe: "error",
        teks: "Centang konfirmasi terlebih dahulu sebelum menautkan data lama.",
      });
      return;
    }

    setMigratingLegacy(true);
    try {
      const log = await jalankanMigrasiBertahapFirestore({
        uid: user.uid,
        targetBusinessId: targetBiz.id,
        targetBusinessName: targetBiz.name,
        businessesCount: businesses.length,
        mode,
      });

      const [laporanBaru, logsBaru] = await Promise.all([
        auditDataLamaLengkapFirestore(user.uid, businesses),
        muatRiwayatMigrasiFirestore(user.uid),
      ]);
      setLaporanAudit(laporanBaru);
      setRiwayatMigrasi(logsBaru);
      setKonfirmasiManualMigrasi(false);
      setMigrationFeedback({
        tipe: "sukses",
        teks: log.note,
      });
    } catch (err) {
      setMigrationFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menjalankan migrasi data lama.",
      });
    } finally {
      setMigratingLegacy(false);
    }
  }

  if (!authReady) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl bg-paperDark" />
        <div className="h-64 animate-pulse rounded-2xl bg-paperDark" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
                <ShieldCheck className="h-4 w-4" />
                <span>Fondasi Multi-Usaha CuanKit</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
                Kelola satu atau lebih profil usaha dari satu akun
              </h2>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted">
                Masuk dengan Google untuk membuat profil usaha, menyimpan logo &amp; kontak masing-masing bisnis, berpindah usaha aktif, dan mengelola Pusat Data Produk yang terisolasi rapi per usaha.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loginDenganGoogle()}
              disabled={authBusy}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 py-3 font-body text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>{authBusy ? "Menghubungkan..." : "Masuk dengan Google"}</span>
            </button>
          </div>
          <AuthErrorAlert className="mt-4" />
        </div>
      </div>
    );
  }

  const punyaProfilLama = Boolean(profile?.businessName?.trim()) && businesses.length === 0;

  return (
    <div className="space-y-6">
      <AuthErrorAlert />

      {/* Ringkasan Usaha Aktif + Tombol Aksi */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-forest">
              Profil Usaha &amp; Identitas Bisnis
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
              {businesses.length === 0
                ? "Buat Profil Usaha Pertama Anda"
                : `${businesses.length} Profil Usaha Terdaftar`}
            </h2>
            <p className="mt-1 font-body text-xs text-muted">
              {activeBusiness
                ? `Usaha aktif saat ini: ${activeBusiness.name} (${activeBusiness.category}). Pilihan usaha aktif tersimpan otomatis di akun Anda.`
                : "Setiap profil usaha memiliki identitas dan daftar produknya sendiri yang terisolasi."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeBusiness && (
              <Link
                href="/produk"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-forest/30 bg-forest-soft px-4 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
              >
                <Package className="h-4 w-4" />
                <span>Kelola Data Produk</span>
              </Link>
            )}
            <button
              type="button"
              onClick={bukaFormTambah}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Profil Usaha</span>
            </button>
          </div>
        </div>

        {punyaProfilLama && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-forest/30 bg-forest-soft/60 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-body text-xs font-semibold text-forest-dark">
                Identitas toko lama ditemukan: &ldquo;{profile?.businessName}&rdquo;
              </p>
              <p className="mt-0.5 font-body text-xs text-muted">
                Anda dapat mengimpor identitas toko ini langsung menjadi Profil Usaha utama tanpa menghapus data lama.
              </p>
            </div>
            <button
              type="button"
              disabled={importingLegacy}
              onClick={() => void handleImporProfilLama()}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-forest px-4 font-body text-xs font-semibold text-white transition hover:bg-forest-dark disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{importingLegacy ? "Mengimpor..." : "Impor Jadi Usaha Utama"}</span>
            </button>
          </div>
        )}

        {feedback && (
          <p
            role={feedback.tipe === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl px-4 py-3 font-body text-xs font-medium ${
              feedback.tipe === "error"
                ? "border border-ledger/25 bg-ledger/5 text-ledger"
                : "border border-forest/25 bg-forest-soft text-forest-dark"
            }`}
          >
            {feedback.teks}
          </p>
        )}
      </div>

      {/* Form Tambah / Edit Profil Usaha */}
      {modeForm !== "tertutup" && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-forest/30 bg-surface p-5 shadow-card sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-forest" />
              <h3 className="font-display text-lg font-semibold text-ink">
                {modeForm === "edit" ? "Edit Profil Usaha" : "Buat Profil Usaha Baru"}
              </h3>
            </div>
            {businesses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setModeForm("tertutup");
                  setEditingId(null);
                }}
                aria-label="Tutup form profil usaha"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 bg-paper text-muted transition hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="biz-name"
                className="block font-body text-xs font-semibold text-ink"
              >
                Nama Usaha *
              </label>
              <input
                id="biz-name"
                type="text"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Misal: Warung Kopi Nusantara"
                className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="biz-category"
                className="block font-body text-xs font-semibold text-ink"
              >
                Jenis / Kategori Usaha *
              </label>
              <select
                id="biz-category"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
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
                htmlFor="biz-phone"
                className="block font-body text-xs font-semibold text-ink"
              >
                Nomor Telepon / WhatsApp
              </label>
              <input
                id="biz-phone"
                type="tel"
                maxLength={32}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Misal: 081234567890"
                className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="biz-started-at"
                className="block font-body text-xs font-semibold text-ink"
              >
                Tanggal Mulai Usaha
              </label>
              <input
                id="biz-started-at"
                type="date"
                value={form.startedAt}
                onChange={(e) => setForm((p) => ({ ...p, startedAt: e.target.value }))}
                className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-mono text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="biz-address"
                className="block font-body text-xs font-semibold text-ink"
              >
                Alamat Usaha
              </label>
              <input
                id="biz-address"
                type="text"
                maxLength={240}
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Misal: Jl. Sudirman No. 25, Bandung"
                className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="biz-description"
                className="block font-body text-xs font-semibold text-ink"
              >
                Deskripsi Singkat Usaha
              </label>
              <textarea
                id="biz-description"
                rows={2}
                maxLength={300}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Ceritakan produk utama, layanan, atau ciri khas usaha Anda..."
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <p className="font-body text-xs font-semibold text-ink">
                Logo Usaha &amp; Status Operasional
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink/10 bg-paper p-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/15 bg-surface">
                    {form.logoData ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={form.logoData}
                        alt="Pratinjau logo usaha"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Building2 className="h-5 w-5 text-muted" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="biz-logo-upload"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-surface px-3 font-body text-xs font-semibold text-ink transition hover:border-forest"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Unggah Logo</span>
                      </label>
                      <input
                        id="biz-logo-upload"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleLogoUpload(e)}
                        className="sr-only"
                      />
                      {form.logoData && (
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, logoData: "" }))}
                          className="font-body text-xs font-medium text-ledger hover:underline"
                        >
                          Hapus logo
                        </button>
                      )}
                    </div>
                    <p className="font-body text-[11px] text-muted">
                      PNG, JPG, WebP — otomatis dikompres agar ringan di kop nota.
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="biz-is-active"
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-ink/10 bg-surface px-3.5 py-2"
                >
                  <input
                    id="biz-is-active"
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isActive: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-ink/30 text-forest focus:ring-forest"
                  />
                  <span className="font-body text-xs font-semibold text-ink">
                    Usaha berstatus Aktif
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? "Menyimpan..."
                  : modeForm === "edit"
                  ? "Simpan Perubahan Usaha"
                  : "Simpan Profil Usaha"}
              </span>
            </button>
            {businesses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setModeForm("tertutup");
                  setEditingId(null);
                }}
                className="inline-flex min-h-[42px] items-center rounded-xl border border-ink/15 bg-paper px-4 py-2.5 font-body text-xs font-semibold text-muted transition hover:text-ink"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      {/* Daftar Profil Usaha */}
      {businessesLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-44 animate-pulse rounded-2xl bg-paperDark" />
          <div className="h-44 animate-pulse rounded-2xl bg-paperDark" />
        </div>
      ) : businesses.length > 0 ? (
        <section aria-label="Daftar Profil Usaha">
          <div className="grid gap-4 md:grid-cols-2">
            {businesses.map((biz) => {
              const sedangDipilih = activeBusiness?.id === biz.id;
              const isBusy = busyId === biz.id;
              return (
                <article
                  key={biz.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-surface p-5 shadow-card transition ${
                    sedangDipilih ? "border-forest/50 ring-1 ring-forest/20" : "border-ink/10"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-paper">
                          {biz.logoData ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={biz.logoData}
                              alt={biz.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Building2 className="h-5 w-5 text-forest" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-semibold text-ink">
                            {biz.name}
                          </h3>
                          <p className="truncate font-body text-xs text-muted">
                            {biz.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {sedangDipilih && (
                          <span className="font-mono text-[11px] font-semibold text-forest">
                            Usaha Aktif
                          </span>
                        )}
                        <span
                          className={`font-mono text-[11px] font-medium ${
                            biz.isActive ? "text-ink" : "text-ledger"
                          }`}
                        >
                          {biz.isActive ? "Operasional Aktif" : "Nonaktif"}
                        </span>
                      </div>
                    </div>

                    {biz.description && (
                      <p className="mt-3 font-body text-xs leading-relaxed text-muted">
                        {biz.description}
                      </p>
                    )}

                    <dl className="mt-3 space-y-1.5 border-t border-ink/10 pt-3 font-body text-xs text-muted">
                      {biz.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-forest" />
                          <dd className="truncate">{biz.phone}</dd>
                        </div>
                      )}
                      {biz.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                          <dd className="line-clamp-2">{biz.address}</dd>
                        </div>
                      )}
                      {biz.startedAt && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-forest" />
                          <dd className="font-mono text-[11px]">
                            Berdiri sejak {biz.startedAt}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3.5">
                    {!sedangDipilih ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSwitchAktif(biz)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest-dark px-3.5 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isBusy ? "Berpindah..." : "Jadikan Usaha Aktif"}</span>
                      </button>
                    ) : (
                      <Link
                        href="/produk"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-forest/30 bg-forest-soft px-3.5 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
                      >
                        <Package className="h-3.5 w-3.5" />
                        <span>Buka Data Produk</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => bukaFormEdit(biz)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-semibold text-ink transition hover:border-forest/40"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatusAktif(biz)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-medium text-muted transition hover:text-ink"
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>{biz.isActive ? "Nonaktifkan" : "Aktifkan"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void bukaKonfirmasiHapus(biz)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-medium text-ledger transition hover:border-ledger/40 hover:bg-ledger/5"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Modal Konfirmasi Hapus dengan Perlindungan Data */}
      {deleteDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-hapus-usaha"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-ink/15 bg-surface p-6 shadow-card">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ledger/10 text-ledger">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="judul-hapus-usaha"
                  className="font-display text-lg font-semibold text-ink"
                >
                  Hapus Profil Usaha &ldquo;{deleteDialog.business.name}&rdquo;?
                </h3>
                {deleteDialog.checking ? (
                  <p className="mt-2 font-body text-xs text-muted">
                    Memeriksa data produk terkait...
                  </p>
                ) : deleteDialog.productCount > 0 ? (
                  <p className="mt-2 font-body text-xs leading-relaxed text-ledger">
                    Usaha ini masih memiliki{" "}
                    <strong className="font-mono">{deleteDialog.productCount}</strong>{" "}
                    produk di Pusat Data Produk. Demi perlindungan data, penghapusan permanen dikunci. Hapus produk terkait terlebih dahulu di halaman Data Produk atau pilih{" "}
                    <strong>Nonaktifkan Usaha</strong> agar seluruh data tetap aman.
                  </p>
                ) : (
                  <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                    Tidak ada produk aktif di Pusat Data Produk yang terikat dengan profil usaha ini. Jika dihapus, data histori transaksi lama (Buku Kas, Nota, Stok) milik akun Anda tetap aman dan tidak dihapus.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteDialog(null)}
                className="inline-flex h-10 items-center rounded-xl border border-ink/15 bg-paper px-4 font-body text-xs font-semibold text-ink"
              >
                Batal
              </button>
              {!deleteDialog.checking && deleteDialog.productCount > 0 ? (
                <Link
                  href="/produk"
                  onClick={() => setDeleteDialog(null)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white"
                >
                  <span>Kelola Produk Usaha Ini</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={deleteDialog.checking || deleting}
                  onClick={() => void handleKonfirmasiHapus()}
                  className="inline-flex h-10 items-center rounded-xl bg-ledger px-4 font-body text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Ya, Hapus Profil Usaha"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Kesiapan Integrasi Lintas Fitur & Perlindungan Data Lama */}
      <section
        aria-label="Kesiapan Integrasi Pusat Data Usaha"
        className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">
                Fondasi Integrasi Lintas Fitur
              </h3>
              <p className="font-body text-xs text-muted">
                Seluruh data lama Anda tetap aman. Struktur Profil Usaha &amp; Data Produk ini disiapkan agar fitur operasional CuanKit terhubung satu sama lain secara bertahap.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={auditingLegacy}
            onClick={() => void handleAuditDataLama()}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40"
          >
            <Database className="h-3.5 w-3.5 text-forest" />
            <span>{auditingLegacy ? "Memeriksa..." : "Periksa Data Lama Akun"}</span>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DAFTAR_KESIAPAN_INTEGRASI.map((item) => (
            <Link
              key={item.fitur}
              href={item.rute}
              className="rounded-xl border border-ink/10 bg-paper p-3.5 transition hover:border-forest/35"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-body text-xs font-semibold text-ink">{item.fitur}</p>
                <span className="font-mono text-[10px] font-semibold text-forest">
                  {item.statusFondasi === "terhubung_identitas"
                    ? "Aktif"
                    : "Siap Fase 2"}
                </span>
              </div>
              <p className="mt-1 font-body text-[11px] leading-relaxed text-muted">
                {item.catatan}
              </p>
            </Link>
          ))}
        </div>

          {laporanAudit && (
            <div className="mt-4 space-y-4 rounded-xl border border-ink/10 bg-paper p-4">
              <div className="flex flex-col justify-between gap-2 border-b border-ink/10 pb-3 sm:flex-row sm:items-center">
                <div>
                  <p className="font-body text-xs font-semibold text-ink">
                    Audit Data Operasional Multi-Usaha (Read-Only &amp; Non-Destruktif)
                  </p>
                  <p className="mt-0.5 font-body text-[11px] text-muted">
                    {laporanAudit.alasan}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-lg border border-ink/10 bg-surface px-2.5 py-1 text-ink tabular-nums">
                    {laporanAudit.totalSudahTerhubung} terhubung
                  </span>
                  <span
                    className={`rounded-lg border px-2.5 py-1 tabular-nums ${
                      laporanAudit.totalTanpaBusinessId > 0
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-800"
                        : "border-forest/30 bg-forest-soft text-forest-dark"
                    }`}
                  >
                    {laporanAudit.totalTanpaBusinessId} belum tertaut
                  </span>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {laporanAudit.perKoleksi.map((row) => (
                  <div
                    key={row.collectionName}
                    className="flex items-center justify-between gap-2 rounded-lg border border-ink/10 bg-surface px-3 py-2 font-mono text-[11px]"
                  >
                    <span className="truncate text-ink">{row.collectionName}</span>
                    {row.terkunciPro ? (
                      <span className="shrink-0 text-[10px] text-muted">Pro Only</span>
                    ) : (
                      <span className="shrink-0 tabular-nums text-muted">
                        {row.sudahPunyaBusinessId}/{row.totalSampled}
                        {row.tanpaBusinessId > 0 ? (
                          <span className="ml-1 font-semibold text-amber-700">
                            (+{row.tanpaBusinessId})
                          </span>
                        ) : null}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {migrationFeedback && (
                <p
                  role={migrationFeedback.tipe === "error" ? "alert" : "status"}
                  className={`rounded-xl px-3.5 py-2.5 font-body text-xs font-medium ${
                    migrationFeedback.tipe === "error"
                      ? "border border-ledger/25 bg-ledger/5 text-ledger"
                      : "border border-forest/25 bg-forest-soft text-forest-dark"
                  }`}
                >
                  {migrationFeedback.teks}
                </p>
              )}

              {laporanAudit.statusKesiapan === "siap_satu_usaha" && businesses[0] && (
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-forest/30 bg-forest-soft/50 p-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-body text-xs font-semibold text-forest-dark">
                      Siap Tautkan {laporanAudit.totalTanpaBusinessId} Dokumen Lama ke &ldquo;{businesses[0].name}&rdquo;
                    </p>
                    <p className="mt-0.5 font-body text-[11px] text-muted">
                      Hanya mengisi businessId pada dokumen yang belum memilikinya. Tidak menghapus atau menimpa data yang sudah terhubung.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={migratingLegacy}
                    onClick={() => void handleJalankanMigrasi("auto_single")}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {migratingLegacy
                        ? "Menautkan..."
                        : `Tautkan ke ${businesses[0].name}`}
                    </span>
                  </button>
                </div>
              )}

              {laporanAudit.statusKesiapan === "perlu_konfirmasi_manual" && (
                <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                  <div>
                    <p className="font-body text-xs font-semibold text-ink">
                      Konfirmasi Manual Diperlukan ({businesses.length} Profil Usaha Terdeteksi)
                    </p>
                    <p className="mt-0.5 font-body text-[11px] text-muted">
                      Sistem memblokir penggabungan otomatis agar data antar usaha tidak tercampur. Pilih satu profil usaha tujuan untuk {laporanAudit.totalTanpaBusinessId} dokumen lama yang belum memiliki businessId.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                    <div>
                      <label
                        htmlFor="migrasi-target-usaha"
                        className="block font-body text-[11px] font-semibold text-ink"
                      >
                        Usaha Tujuan Penautan Data Lama *
                      </label>
                      <select
                        id="migrasi-target-usaha"
                        value={targetMigrationBizId}
                        onChange={(e) => setTargetMigrationBizId(e.target.value)}
                        className="mt-1 h-10 w-full rounded-xl border border-ink/15 bg-surface px-3 font-body text-xs text-ink focus:border-forest focus:outline-none"
                      >
                        <option value="">-- Pilih Profil Usaha Tujuan --</option>
                        {businesses.map((biz) => (
                          <option key={biz.id} value={biz.id}>
                            {biz.name} ({biz.category})
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={
                        migratingLegacy || !targetMigrationBizId || !konfirmasiManualMigrasi
                      }
                      onClick={() => void handleJalankanMigrasi("manual_multi")}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {migratingLegacy ? "Menautkan Data..." : "Jalankan Migrasi Terpilih"}
                      </span>
                    </button>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2 font-body text-[11px] text-ink">
                    <input
                      type="checkbox"
                      checked={konfirmasiManualMigrasi}
                      onChange={(e) => setKonfirmasiManualMigrasi(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-ink/30 text-forest focus:ring-forest"
                    />
                    <span>
                      Saya yakin menautkan seluruh dokumen operasional yang belum memiliki businessId ke usaha terpilih di atas.
                    </span>
                  </label>
                </div>
              )}

              {riwayatMigrasi.length > 0 && (
                <div className="border-t border-ink/10 pt-3">
                  <p className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Riwayat Migrasi Terakhir
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {riwayatMigrasi.slice(0, 5).map((log) => (
                      <li
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink/10 bg-surface px-3 py-2 text-[11px]"
                      >
                        <div className="min-w-0">
                          <span className="font-body font-semibold text-ink">
                            {log.targetBusinessName}
                          </span>
                          <span className="ml-2 font-mono text-[10px] text-muted">
                            ({log.mode === "auto_single" ? "1 usaha" : "manual"})
                          </span>
                          <p className="mt-0.5 font-body text-[11px] text-muted">
                            {log.note}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-forest tabular-nums">
                          {log.totalUpdated} dok
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
      </section>
    </div>
  );
}
