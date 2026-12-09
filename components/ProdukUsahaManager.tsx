"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import {
  Building2,
  Download,
  ImagePlus,
  LogIn,
  Package,
  Pencil,
  Plus,
  Power,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import AuthErrorAlert from "@/components/AuthErrorAlert";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { angkaNonNegatif, formatRupiah } from "@/lib/hitung";
import { kompresFotoProduk } from "@/lib/katalog";
import {
  eksporCSVProdukUsaha,
  filterProdukUntukUsaha,
  hapusProdukUsahaFirestore,
  hitungMarginProduk,
  KATEGORI_PRODUK_UMUM,
  perbaruiProdukUsahaFirestore,
  SATUAN_PRODUK_UMUM,
  tambahProdukUsahaFirestore,
  ubahStatusProdukUsahaFirestore,
  type BusinessProductInput,
  type BusinessProductRecord,
} from "@/lib/produkUsaha";

const FORM_PRODUK_KOSONG: BusinessProductInput = {
  name: "",
  sku: "",
  category: "Makanan",
  unit: "pcs",
  hpp: 0,
  sellPrice: 0,
  description: "",
  imageData: "",
  isActive: true,
};

export default function ProdukUsahaManager() {
  const {
    user,
    activeBusiness,
    businesses,
    businessesLoading,
    authReady,
    authBusy,
    loginDenganGoogle,
  } = useFirebaseAuth();

  const [productsCloud, setProductsCloud] = useState<BusinessProductRecord[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [modeForm, setModeForm] = useState<"tertutup" | "tambah" | "edit">("tertutup");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BusinessProductInput>(FORM_PRODUK_KOSONG);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState<string | null>(null);

  const [cari, setCari] = useState("");
  const [filterKategori, setFilterKategori] = useState("semua");
  const [filterStatus, setFilterStatus] = useState<"semua" | "aktif" | "nonaktif">("semua");
  const [feedback, setFeedback] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const activeBizId = activeBusiness?.id || null;
  const [autoTambahTerpakai, setAutoTambahTerpakai] = useState(false);

  // Reset form edit ketika berpindah profil usaha agar tidak pernah tercampur lintas usaha
  useEffect(() => {
    setModeForm("tertutup");
    setEditingId(null);
    setKonfirmasiHapusId(null);
    setForm(FORM_PRODUK_KOSONG);
  }, [activeBizId]);

  useEffect(() => {
    if (autoTambahTerpakai || !activeBizId) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("tambah") === "1") {
      setModeForm("tambah");
      setEditingId(null);
      setForm(FORM_PRODUK_KOSONG);
      setAutoTambahTerpakai(true);
    }
  }, [activeBizId, autoTambahTerpakai]);

  // Langganan Firestore strictly isolated per ownerId AND activeBizId
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !activeBizId) {
      setProductsCloud([]);
      setLoadingProducts(false);
      return;
    }

    setLoadingProducts(true);
    const qProd = query(
      collection(db, "businessProducts"),
      where("ownerId", "==", user.uid),
      where("businessId", "==", activeBizId),
      limit(250)
    );

    const unsub = onSnapshot(
      qProd,
      (snap) => {
        const raw = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BusinessProductRecord, "id">),
        }));
        const isolated = filterProdukUntukUsaha(raw, activeBizId);
        isolated.sort((a, b) => a.name.localeCompare(b.name, "id"));
        setProductsCloud(isolated);
        setLoadingProducts(false);
      },
      (err) => {
        setLoadingProducts(false);
        handleFirestoreError(err, OperationType.LIST, "businessProducts");
      }
    );

    return () => unsub();
  }, [authReady, user, activeBizId]);

  const kategoriTersedia = useMemo(() => {
    const setKat = new Set<string>();
    for (const p of productsCloud) {
      if (p.category) setKat.add(p.category);
    }
    return Array.from(setKat).sort((a, b) => a.localeCompare(b, "id"));
  }, [productsCloud]);

  const produkTersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return productsCloud.filter((p) => {
      if (filterStatus === "aktif" && !p.isActive) return false;
      if (filterStatus === "nonaktif" && p.isActive) return false;
      if (filterKategori !== "semua" && p.category !== filterKategori) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [productsCloud, cari, filterKategori, filterStatus]);

  const ringkasan = useMemo(() => {
    const aktif = productsCloud.filter((p) => p.isActive);
    const totalMarginPersen = aktif.reduce(
      (sum, p) => sum + hitungMarginProduk(p.hpp, p.sellPrice).marginPersen,
      0
    );
    const rataMargin =
      aktif.length > 0 ? Math.round((totalMarginPersen / aktif.length) * 10) / 10 : 0;
    return {
      total: productsCloud.length,
      aktif: aktif.length,
      nonaktif: productsCloud.length - aktif.length,
      rataMargin,
    };
  }, [productsCloud]);

  const previewMargin = useMemo(
    () => hitungMarginProduk(form.hpp, form.sellPrice),
    [form.hpp, form.sellPrice]
  );

  function bukaFormTambah() {
    setModeForm("tambah");
    setEditingId(null);
    setForm(FORM_PRODUK_KOSONG);
    setFeedback(null);
  }

  function bukaFormEdit(prod: BusinessProductRecord) {
    setModeForm("edit");
    setEditingId(prod.id);
    setForm({
      name: prod.name,
      sku: prod.sku,
      category: prod.category,
      unit: prod.unit,
      hpp: prod.hpp,
      sellPrice: prod.sellPrice,
      description: prod.description,
      imageData: prod.imageData,
      isActive: prod.isActive,
    });
    setFeedback(null);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const dataUrl = await kompresFotoProduk(file);
      setForm((p) => ({ ...p, imageData: dataUrl }));
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal memproses foto produk.",
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !activeBusiness) return;
    setSaving(true);
    setFeedback(null);
    try {
      if (modeForm === "edit" && editingId) {
        await perbaruiProdukUsahaFirestore(editingId, form);
        setFeedback({
          tipe: "sukses",
          teks: `Produk "${form.name.trim()}" pada usaha ${activeBusiness.name} berhasil diperbarui.`,
        });
        setModeForm("tertutup");
        setEditingId(null);
      } else {
        await tambahProdukUsahaFirestore({
          uid: user.uid,
          businessId: activeBusiness.id,
          input: form,
        });
        setFeedback({
          tipe: "sukses",
          teks: `Produk "${form.name.trim()}" berhasil ditambahkan ke ${activeBusiness.name}.`,
        });
        setModeForm("tertutup");
        setForm(FORM_PRODUK_KOSONG);
      }
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menyimpan produk.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleAktif(prod: BusinessProductRecord) {
    setBusyId(prod.id);
    setFeedback(null);
    try {
      await ubahStatusProdukUsahaFirestore(prod.id, !prod.isActive);
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal mengubah status produk.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleHapusProduk(productId: string) {
    setBusyId(productId);
    setFeedback(null);
    try {
      await hapusProdukUsahaFirestore(productId);
      setKonfirmasiHapusId(null);
      setFeedback({
        tipe: "sukses",
        teks: "Produk berhasil dihapus dari Pusat Data Produk usaha ini.",
      });
    } catch (err) {
      setFeedback({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menghapus produk.",
      });
    } finally {
      setBusyId(null);
    }
  }

  if (!authReady) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl bg-paperDark" />
        <div className="h-64 animate-pulse rounded-2xl bg-paperDark" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
              <ShieldCheck className="h-4 w-4" />
              <span>Pusat Data Produk Bersama</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
              Satu daftar produk rapi untuk tiap profil usaha Anda
            </h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted">
              Masuk dengan Google untuk menyimpan nama produk, SKU, satuan, HPP, harga jual, dan foto produk yang terisolasi per profil usaha.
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
    );
  }

  return (
    <div className="space-y-6">
      <AuthErrorAlert />

      {/* Switcher Usaha Aktif */}
      <PemilihUsahaAktif variant="banner" showProductLink={false} />

      {/* Jika belum punya profil usaha sama sekali */}
      {!businessesLoading && businesses.length === 0 ? (
        <div className="rounded-2xl border border-ink/10 bg-surface p-8 text-center shadow-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-soft text-forest">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="mt-3 font-display text-xl font-semibold text-ink">
            Buat Profil Usaha Terlebih Dahulu
          </h2>
          <p className="mx-auto mt-1.5 max-w-md font-body text-xs leading-relaxed text-muted">
            Setiap produk di Pusat Data Produk selalu terikat pada satu profil usaha agar data antar bisnis Anda tidak tercampur.
          </p>
          <Link
            href="/profil-usaha"
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-xs font-semibold text-white transition hover:bg-forest"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Profil Usaha Pertama</span>
          </Link>
        </div>
      ) : activeBusiness ? (
        <>
          {/* Ringkasan KPI Produk Usaha Aktif */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card">
              <p className="font-body text-xs text-muted">Total Produk</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                {ringkasan.total}
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card">
              <p className="font-body text-xs text-muted">Produk Aktif</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-forest">
                {ringkasan.aktif}
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card">
              <p className="font-body text-xs text-muted">Nonaktif</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-muted">
                {ringkasan.nonaktif}
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card">
              <p className="font-body text-xs text-muted">Rata-rata Margin</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                {ringkasan.rataMargin}%
              </p>
            </div>
          </div>

          {/* Toolbar Tambah, Cari, Filter & Ekspor */}
          <div className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Data Produk — {activeBusiness.name}
                </h2>
                <p className="font-body text-xs text-muted">
                  Hanya produk milik usaha <strong>{activeBusiness.name}</strong> yang ditampilkan di sini.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {productsCloud.length > 0 && (
                  <button
                    type="button"
                    onClick={() => eksporCSVProdukUsaha(productsCloud, activeBusiness.name)}
                    className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-xs font-semibold text-ink transition hover:border-forest/40"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Ekspor CSV</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={bukaFormTambah}
                  className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Produk</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <label htmlFor="cari-produk-usaha" className="sr-only">
                  Cari produk usaha
                </label>
                <input
                  id="cari-produk-usaha"
                  type="search"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari nama produk, SKU, atau kategori..."
                  className="h-10 w-full rounded-xl border border-ink/15 bg-paper pl-9 pr-3 font-body text-xs text-ink focus:border-forest focus:outline-none"
                />
              </div>

              <label htmlFor="filter-kategori-produk" className="sr-only">
                Filter kategori
              </label>
              <select
                id="filter-kategori-produk"
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="h-10 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-medium text-ink focus:border-forest focus:outline-none"
              >
                <option value="semua">Semua Kategori</option>
                {kategoriTersedia.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>

              <label htmlFor="filter-status-produk" className="sr-only">
                Filter status produk
              </label>
              <select
                id="filter-status-produk"
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as "semua" | "aktif" | "nonaktif")
                }
                className="h-10 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-medium text-ink focus:border-forest focus:outline-none"
              >
                <option value="semua">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>

            {feedback && (
              <p
                role={feedback.tipe === "error" ? "alert" : "status"}
                className={`mt-4 rounded-xl px-4 py-2.5 font-body text-xs font-medium ${
                  feedback.tipe === "error"
                    ? "border border-ledger/25 bg-ledger/5 text-ledger"
                    : "border border-forest/25 bg-forest-soft text-forest-dark"
                }`}
              >
                {feedback.teks}
              </p>
            )}
          </div>

          {/* Form Tambah / Edit Produk */}
          {modeForm !== "tertutup" && (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-forest/30 bg-surface p-5 shadow-card sm:p-6"
            >
              <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-forest" />
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {modeForm === "edit" ? "Edit Produk" : `Tambah Produk (${activeBusiness.name})`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setModeForm("tertutup");
                    setEditingId(null);
                  }}
                  aria-label="Tutup form produk"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 bg-paper text-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2 lg:col-span-2">
                  <label
                    htmlFor="prod-name"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Nama Produk *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Misal: Es Kopi Susu Gula Aren"
                    className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-sku"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Kode SKU (Opsional)
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    maxLength={40}
                    value={form.sku}
                    onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                    placeholder="Misal: KOP-001"
                    className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-mono text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-category"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Kategori Produk
                  </label>
                  <select
                    id="prod-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  >
                    {KATEGORI_PRODUK_UMUM.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-unit"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Satuan *
                  </label>
                  <select
                    id="prod-unit"
                    value={form.unit}
                    onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  >
                    {SATUAN_PRODUK_UMUM.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-hpp"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Harga Pokok Produksi / Modal (Rp)
                  </label>
                  <input
                    id="prod-hpp"
                    type="number"
                    min={0}
                    value={form.hpp}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        hpp: angkaNonNegatif(e.target.value),
                      }))
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-sell-price"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Harga Jual (Rp)
                  </label>
                  <input
                    id="prod-sell-price"
                    type="number"
                    min={0}
                    value={form.sellPrice}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        sellPrice: angkaNonNegatif(e.target.value),
                      }))
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 font-mono text-sm tabular-nums text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div className="flex items-end">
                  <div className="w-full rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                    <p className="font-body text-[11px] text-muted">
                      Estimasi Laba / Margin
                    </p>
                    <p
                      className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                        previewMargin.labaUnit >= 0 ? "text-forest" : "text-ledger"
                      }`}
                    >
                      {formatRupiah(previewMargin.labaUnit)} ({previewMargin.marginPersen}%)
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label
                    htmlFor="prod-description"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Deskripsi Produk
                  </label>
                  <textarea
                    id="prod-description"
                    rows={2}
                    maxLength={400}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Keterangan rasa, ukuran, atau detail yang nantinya bisa tampil di katalog digital..."
                    className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink/10 bg-paper p-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/15 bg-surface">
                        {form.imageData ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={form.imageData}
                            alt="Pratinjau foto produk"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImagePlus className="h-5 w-5 text-muted" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            htmlFor="prod-image-upload"
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-surface px-3 font-body text-xs font-semibold text-ink transition hover:border-forest"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                            <span>Unggah Foto Produk</span>
                          </label>
                          <input
                            id="prod-image-upload"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => void handleImageUpload(e)}
                            className="sr-only"
                          />
                          {form.imageData && (
                            <button
                              type="button"
                              onClick={() => setForm((p) => ({ ...p, imageData: "" }))}
                              className="font-body text-xs font-medium text-ledger hover:underline"
                            >
                              Hapus foto
                            </button>
                          )}
                        </div>
                        <p className="font-body text-[11px] text-muted">
                          Opsional — PNG/JPG/WebP otomatis dikompres (&le; 160 KB).
                        </p>
                      </div>
                    </div>

                    <label
                      htmlFor="prod-is-active"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ink/10 bg-surface px-3.5 py-2"
                    >
                      <input
                        id="prod-is-active"
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, isActive: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-ink/30 text-forest focus:ring-forest"
                      />
                      <span className="font-body text-xs font-semibold text-ink">
                        Produk Aktif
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
                      ? "Simpan Perubahan Produk"
                      : "Simpan Produk"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModeForm("tertutup");
                    setEditingId(null);
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-ink/15 bg-paper px-4 py-2.5 font-body text-xs font-semibold text-muted hover:text-ink"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          {/* Daftar Produk */}
          {loadingProducts ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-36 animate-pulse rounded-2xl bg-paperDark" />
              <div className="h-36 animate-pulse rounded-2xl bg-paperDark" />
              <div className="h-36 animate-pulse rounded-2xl bg-paperDark" />
            </div>
          ) : produkTersaring.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-surface p-8 text-center shadow-card">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-paper text-muted">
                <Package className="h-6 w-6" />
              </div>
              <p className="mt-3 font-body text-sm font-semibold text-ink">
                {productsCloud.length === 0
                  ? `Belum ada produk untuk usaha "${activeBusiness.name}"`
                  : "Tidak ada produk yang cocok dengan pencarian/filter"}
              </p>
              <p className="mt-1 font-body text-xs text-muted">
                {productsCloud.length === 0
                  ? "Tambahkan produk pertama untuk usaha ini agar siap digunakan di Generator Nota, Stok, dan Katalog."
                  : "Ubah kata kunci pencarian atau pilih kategori lain."}
              </p>
              {productsCloud.length === 0 && (
                <button
                  type="button"
                  onClick={bukaFormTambah}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Produk Pertama</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {produkTersaring.map((prod) => {
                const m = hitungMarginProduk(prod.hpp, prod.sellPrice);
                const isBusy = busyId === prod.id;
                return (
                  <article
                    key={prod.id}
                    className={`flex flex-col justify-between rounded-2xl border bg-surface p-4 shadow-card transition ${
                      prod.isActive ? "border-ink/10" : "border-ink/10 opacity-75"
                    }`}
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-paper">
                          {prod.imageData ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={prod.imageData}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-forest" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate font-body text-sm font-semibold text-ink">
                              {prod.name}
                            </h3>
                            <span
                              className={`shrink-0 font-mono text-[10px] font-semibold ${
                                prod.isActive ? "text-forest" : "text-ledger"
                              }`}
                            >
                              {prod.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate font-body text-xs text-muted">
                            {prod.category} · per {prod.unit}
                            {prod.sku ? ` · SKU ${prod.sku}` : ""}
                          </p>
                        </div>
                      </div>

                      {prod.description && (
                        <p className="mt-2.5 line-clamp-2 font-body text-xs text-muted">
                          {prod.description}
                        </p>
                      )}

                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-ink/10 bg-paper p-2.5">
                        <div>
                          <p className="font-body text-[10px] text-muted">HPP</p>
                          <p className="truncate font-mono text-xs font-semibold tabular-nums text-ink">
                            {formatRupiah(prod.hpp)}
                          </p>
                        </div>
                        <div>
                          <p className="font-body text-[10px] text-muted">Harga Jual</p>
                          <p className="truncate font-mono text-xs font-bold tabular-nums text-forest-dark">
                            {formatRupiah(prod.sellPrice)}
                          </p>
                        </div>
                        <div>
                          <p className="font-body text-[10px] text-muted">Margin</p>
                          <p
                            className={`truncate font-mono text-xs font-semibold tabular-nums ${
                              m.labaUnit >= 0 ? "text-forest" : "text-ledger"
                            }`}
                          >
                            {m.marginPersen}%
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-ink/10 pt-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => bukaFormEdit(prod)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-ink/15 bg-paper px-2.5 font-body text-xs font-semibold text-ink hover:border-forest/40"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleAktif(prod)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-ink/15 bg-paper px-2.5 font-body text-xs font-medium text-muted hover:text-ink"
                      >
                        <Power className="h-3 w-3" />
                        <span>{prod.isActive ? "Nonaktifkan" : "Aktifkan"}</span>
                      </button>
                      {konfirmasiHapusId === prod.id ? (
                        <div className="ml-auto flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleHapusProduk(prod.id)}
                            className="inline-flex h-8 items-center rounded-lg bg-ledger px-2.5 font-body text-xs font-semibold text-white"
                          >
                            {isBusy ? "..." : "Hapus"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setKonfirmasiHapusId(null)}
                            className="inline-flex h-8 items-center rounded-lg border border-ink/15 bg-paper px-2 font-body text-xs text-muted"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setKonfirmasiHapusId(prod.id)}
                          className="ml-auto inline-flex h-8 items-center gap-1 rounded-lg border border-ink/15 bg-paper px-2.5 font-body text-xs font-medium text-ledger hover:border-ledger/40"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
