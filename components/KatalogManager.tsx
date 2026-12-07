"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import {
  Check,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  QrCode,
  Search,
  Store,
  Trash2,
  Upload,
} from "lucide-react";
import AuthAkunPanel from "@/components/AuthAkunPanel";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";
import ProFeatureGate from "@/components/ProFeatureGate";
import TombolUnduh from "@/components/TombolUnduh";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { angkaNonNegatif, formatRupiah } from "@/lib/hitung";
import { dariProdukKeKatalogInput } from "@/lib/integrasiUsaha";
import {
  bacaKatalogLokal,
  BATAS_PRODUK_KATALOG_GRATIS,
  buatSlugDariNama,
  buatTautanWhatsAppOrderProduk,
  filterKatalogByUsaha,
  hapusProdukKatalogFirestore,
  KATEGORI_PRODUK_KATALOG,
  kompresFotoProduk,
  perbaruiProdukKatalogFirestore,
  simpanKatalogLokal,
  simpanTokoKatalogFirestore,
  tambahProdukKatalogFirestore,
  type CatalogProductInput,
  type CatalogProductRecord,
  type CatalogStoreInput,
  type CatalogStoreRecord,
} from "@/lib/katalog";
import { kompresLogoGambar } from "@/lib/nota";
import { cekAksesFitur, tanggalHariIniISO } from "@/lib/paket";
import {
  filterProdukUntukUsaha,
  type BusinessProductRecord,
} from "@/lib/produkUsaha";

const FORM_TOKO_KOSONG: CatalogStoreInput = {
  slug: "",
  storeName: "",
  tagline: "",
  whatsappNumber: "",
  address: "",
  logoData: "",
  isPublished: true,
};

const FORM_PRODUK_KOSONG: CatalogProductInput = {
  name: "",
  price: 0,
  unit: "pcs",
  category: "Makanan",
  description: "",
  imageData: "",
  isAvailable: true,
  isPublished: true,
};

export default function KatalogManager() {
  const { user, profile, activeBusiness, effectivePlan, authReady, profileLoading } =
    useFirebaseAuth();
  const isProActive = Boolean(
    authReady &&
      !profileLoading &&
      user &&
      user.emailVerified &&
      effectivePlan === "premium"
  );

  const [storeCloud, setStoreCloud] = useState<CatalogStoreRecord | null>(null);
  const [productsCloud, setProductsCloud] = useState<CatalogProductRecord[]>(
    []
  );
  const [masterProducts, setMasterProducts] = useState<BusinessProductRecord[]>(
    []
  );
  const [masterPilihan, setMasterPilihan] = useState<string>("");
  const [syncingMaster, setSyncingMaster] = useState(false);
  const [storeTamu, setStoreTamu] = useState<CatalogStoreRecord | null>(null);
  const [productsTamu, setProductsTamu] = useState<CatalogProductRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Form Profil Toko
  const [storeForm, setStoreForm] = useState<CatalogStoreInput>(
    FORM_TOKO_KOSONG
  );
  const [slugDieditManual, setSlugDieditManual] = useState(false);
  const [savingStore, setSavingStore] = useState(false);
  const [feedbackStore, setFeedbackStore] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  // QR Code Preview & Salin Tautan
  const [originUrl, setOriginUrl] = useState("https://www.cuankit.id");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [tersalin, setTersalin] = useState(false);

  // Form Produk
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] =
    useState<CatalogProductInput>(FORM_PRODUK_KOSONG);
  const [savingProduct, setSavingProduct] = useState(false);
  const [feedbackProduct, setFeedbackProduct] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);
  const [hapusKonfirmasiId, setHapusKonfirmasiId] = useState<string | null>(
    null
  );
  const [cari, setCari] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOriginUrl(window.location.origin);
    }
    const lokal = bacaKatalogLokal();
    setStoreTamu(lokal.store);
    setProductsTamu(lokal.products);
    if (lokal.store) {
      setStoreForm({
        slug: lokal.store.slug,
        storeName: lokal.store.storeName,
        tagline: lokal.store.tagline,
        whatsappNumber: lokal.store.whatsappNumber,
        address: lokal.store.address,
        logoData: lokal.store.logoData,
        isPublished: lokal.store.isPublished,
      });
    }
  }, []);

  // Isi default profil toko hanya jika belum login atau belum memiliki profil usaha aktif
  useEffect(() => {
    if (!profile || activeBusiness) return;
    setStoreForm((prev) => {
      if (prev.storeName || storeCloud) return prev;
      const defaultName = profile.businessName || "";
      return {
        ...prev,
        storeName: defaultName,
        slug: defaultName ? buatSlugDariNama(defaultName) : prev.slug,
        whatsappNumber: profile.businessPhone || prev.whatsappNumber,
        address: profile.businessAddress || prev.address,
        logoData: profile.businessLogoData || prev.logoData,
      };
    });
  }, [profile, activeBusiness, storeCloud]);

  // Reset state saat activeBusiness berubah agar etalase antar usaha terisolasi bersih
  useEffect(() => {
    setStoreCloud(null);
    setProductsCloud([]);
    setMasterProducts([]);
    setMasterPilihan("");
    setEditingProductId(null);
    setProductForm(FORM_PRODUK_KOSONG);
    setSlugDieditManual(false);
    setHapusKonfirmasiId(null);
    setFeedbackStore(null);
    setFeedbackProduct(null);
    setCari("");
    if (activeBusiness) {
      setStoreForm({
        slug: buatSlugDariNama(activeBusiness.name),
        storeName: activeBusiness.name || "",
        tagline: "",
        whatsappNumber: activeBusiness.phone || "",
        address: activeBusiness.address || "",
        logoData: activeBusiness.logoData || "",
        isPublished: true,
      });
    } else {
      setStoreForm(FORM_TOKO_KOSONG);
    }
  }, [activeBusiness]);

  useEffect(() => {
    if (!isProActive || !user || !activeBusiness?.id) {
      setStoreCloud(null);
      setProductsCloud([]);
      setMasterProducts([]);
      setLoading(false);
      return;
    }

    const activeBiz = activeBusiness;
    const activeBizId = activeBiz.id;
    setLoading(true);
    const qStore = query(
      collection(db, "catalogStores"),
      where("ownerId", "==", user.uid),
      where("businessId", "==", activeBizId),
      limit(5)
    );
    const qProducts = query(
      collection(db, "catalogProducts"),
      where("ownerId", "==", user.uid),
      where("businessId", "==", activeBizId),
      limit(200)
    );
    const qMaster = query(
      collection(db, "businessProducts"),
      where("ownerId", "==", user.uid),
      where("businessId", "==", activeBizId),
      limit(150)
    );

    const unsubStore = onSnapshot(
      qStore,
      (snap) => {
        const filtered = filterKatalogByUsaha(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CatalogStoreRecord, "id">),
          })),
          activeBizId
        );
        const first = filtered[0];
        if (first) {
          setStoreCloud(first);
          setStoreForm({
            slug: first.slug,
            storeName: first.storeName,
            tagline: first.tagline,
            whatsappNumber: first.whatsappNumber,
            address: first.address,
            logoData: first.logoData,
            isPublished: first.isPublished,
          });
        } else {
          setStoreCloud(null);
          setSlugDieditManual(false);
          setStoreForm({
            slug: buatSlugDariNama(activeBiz.name),
            storeName: activeBiz.name || "",
            tagline: "",
            whatsappNumber: activeBiz.phone || "",
            address: activeBiz.address || "",
            logoData: activeBiz.logoData || "",
            isPublished: true,
          });
        }
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, "catalogStores");
      }
    );

    const unsubProducts = onSnapshot(
      qProducts,
      (snap) => {
        const rows = filterKatalogByUsaha(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CatalogProductRecord, "id">),
          })),
          activeBizId
        );
        rows.sort((a, b) => a.name.localeCompare(b.name, "id"));
        setProductsCloud(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, "catalogProducts");
      }
    );

    const unsubMaster = onSnapshot(
      qMaster,
      (snap) => {
        const rows = filterProdukUntukUsaha(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<BusinessProductRecord, "id">),
          })),
          activeBizId
        );
        rows.sort((a, b) => a.name.localeCompare(b.name, "id"));
        setMasterProducts(rows);
      },
      () => {
        setMasterProducts([]);
      }
    );

    return () => {
      unsubStore();
      unsubProducts();
      unsubMaster();
    };
  }, [isProActive, user, activeBusiness]);

  const isCloudReady = isProActive;
  const storeAktif = isCloudReady ? storeCloud : storeTamu;
  const productsAktif = isCloudReady ? productsCloud : productsTamu;
  const fiturKatalogPenuh = cekAksesFitur(effectivePlan, "katalog_digital_ekstra");
  const bolehTambahProduk =
    fiturKatalogPenuh || productsAktif.length < BATAS_PRODUK_KATALOG_GRATIS;

  const slugAktif = storeAktif?.slug || buatSlugDariNama(storeForm.slug || storeForm.storeName);
  const urlEtalase = `${originUrl}/toko/${slugAktif}`;

  // Generate QR Code data URL secara langsung setiap urlEtalase berubah
  useEffect(() => {
    let aktif = true;
    QRCode.toDataURL(urlEtalase, {
      width: 340,
      margin: 2,
      color: { dark: "#1B1917", light: "#FFFFFF" },
    })
      .then((url) => {
        if (aktif) setQrDataUrl(url);
      })
      .catch(() => {
        if (aktif) setQrDataUrl("");
      });
    return () => {
      aktif = false;
    };
  }, [urlEtalase]);

  const produkTersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return productsAktif;
    return productsAktif.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [productsAktif, cari]);

  async function handleUnggahLogoToko(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedbackStore(null);
    try {
      const dataUrl = await kompresLogoGambar(file);
      setStoreForm((p) => ({ ...p, logoData: dataUrl }));
    } catch (err) {
      setFeedbackStore({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal memproses logo toko.",
      });
    }
  }

  async function handleUnggahFotoProduk(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedbackProduct(null);
    try {
      const dataUrl = await kompresFotoProduk(file);
      setProductForm((p) => ({ ...p, imageData: dataUrl }));
    } catch (err) {
      setFeedbackProduct({
        tipe: "error",
        teks:
          err instanceof Error ? err.message : "Gagal memproses foto produk.",
      });
    }
  }

  async function handleSimpanToko(e: React.FormEvent) {
    e.preventDefault();
    setFeedbackStore(null);

    if (!storeForm.storeName.trim()) {
      setFeedbackStore({ tipe: "error", teks: "Nama toko wajib diisi." });
      return;
    }
    if (storeForm.whatsappNumber.replace(/\D/g, "").length < 6) {
      setFeedbackStore({
        tipe: "error",
        teks: "Masukkan nomor WhatsApp aktif agar pelanggan dapat memesan.",
      });
      return;
    }

    const slugBersih = storeAktif
      ? storeAktif.slug
      : buatSlugDariNama(storeForm.slug || storeForm.storeName);

    if (!isCloudReady || !user) {
      const tokoLokal: CatalogStoreRecord = {
        id: slugBersih,
        ownerId: "tamu",
        slug: slugBersih,
        storeName: storeForm.storeName.trim(),
        tagline: storeForm.tagline.trim(),
        whatsappNumber: storeForm.whatsappNumber.trim(),
        address: storeForm.address.trim(),
        logoData: storeForm.logoData,
        isPublished: storeForm.isPublished,
      };
      setStoreTamu(tokoLokal);
      simpanKatalogLokal(tokoLokal, productsTamu);
      setFeedbackStore({
        tipe: "sukses",
        teks: "Profil etalase disimpan di browser. Masuk Google agar tautan /toko/" +
          slugBersih +
          " aktif dan bisa dibuka pelanggan dari HP mana pun.",
      });
      return;
    }

    if (!activeBusiness?.id) {
      setFeedbackStore({
        tipe: "error",
        teks: "Pilih atau buat profil usaha aktif terlebih dahulu di bagian atas sebelum mengaktifkan etalase katalog.",
      });
      return;
    }

    setSavingStore(true);
    try {
      await simpanTokoKatalogFirestore(
        user.uid,
        activeBusiness.id,
        { ...storeForm, slug: slugBersih },
        storeCloud
      );
      setFeedbackStore({
        tipe: "sukses",
        teks: `Profil katalog ${activeBusiness.name} tersimpan! Tautan aktif: /toko/${slugBersih}`,
      });
    } catch (err) {
      setFeedbackStore({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan profil katalog toko.",
      });
    } finally {
      setSavingStore(false);
    }
  }

  function resetFormProduk() {
    setEditingProductId(null);
    setMasterPilihan("");
    setProductForm(FORM_PRODUK_KOSONG);
  }

  function pilihDariMasterProduk(productId: string) {
    setMasterPilihan(productId);
    if (!productId) {
      setProductForm((prev) => {
        const { masterProductId: _removed, ...rest } = prev;
        void _removed;
        return rest;
      });
      return;
    }
    const found = masterProducts.find((p) => p.id === productId);
    if (!found) return;
    setEditingProductId(null);
    setProductForm(dariProdukKeKatalogInput(found));
  }

  async function handleTerbitkanLangsungMaster(productId: string) {
    if (!isCloudReady || !user || !activeBusiness?.id) return;
    if (!storeAktif) {
      setFeedbackProduct({
        tipe: "error",
        teks: "Simpan profil etalase toko di bagian atas terlebih dahulu sebelum menerbitkan produk.",
      });
      return;
    }
    const found = masterProducts.find((p) => p.id === productId);
    if (!found) return;

    const payloadKatalog = dariProdukKeKatalogInput(found);
    const existing = productsCloud.find((p) => p.masterProductId === found.id);

    if (!existing && !bolehTambahProduk) {
      setFeedbackProduct({
        tipe: "error",
        teks: `Batas ${BATAS_PRODUK_KATALOG_GRATIS} produk katalog tercapai.`,
      });
      return;
    }

    setSyncingMaster(true);
    setFeedbackProduct(null);
    try {
      if (existing) {
        await perbaruiProdukKatalogFirestore(existing.id, payloadKatalog);
        setFeedbackProduct({
          tipe: "sukses",
          teks: `Produk "${found.name}" di katalog disinkronkan dengan Pusat Data Produk.`,
        });
      } else {
        await tambahProdukKatalogFirestore(
          user.uid,
          activeBusiness.id,
          storeAktif.slug,
          payloadKatalog
        );
        setFeedbackProduct({
          tipe: "sukses",
          teks: `Produk "${found.name}" langsung diterbitkan ke etalase katalog.`,
        });
      }
      setMasterPilihan("");
    } catch (err) {
      setFeedbackProduct({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal menyinkronkan produk dari Pusat Data Produk.",
      });
    } finally {
      setSyncingMaster(false);
    }
  }

  async function handleSimpanProduk(e: React.FormEvent) {
    e.preventDefault();
    setFeedbackProduct(null);

    if (!storeAktif) {
      setFeedbackProduct({
        tipe: "error",
        teks: "Simpan profil toko katalog di bagian atas terlebih dahulu sebelum menambahkan produk.",
      });
      return;
    }

    if (!editingProductId && !bolehTambahProduk) {
      setFeedbackProduct({
        tipe: "error",
        teks: `Paket Gratis dibatasi hingga ${BATAS_PRODUK_KATALOG_GRATIS} produk katalog. Upgrade ke CuanKit Pro untuk katalog tanpa batas.`,
      });
      return;
    }

    if (!productForm.name.trim()) {
      setFeedbackProduct({ tipe: "error", teks: "Nama produk wajib diisi." });
      return;
    }

    if (!isCloudReady || !user) {
      if (editingProductId) {
        const updated = productsTamu.map((p) =>
          p.id === editingProductId ? { ...p, ...productForm } : p
        );
        setProductsTamu(updated);
        simpanKatalogLokal(storeAktif, updated);
        setFeedbackProduct({
          tipe: "sukses",
          teks: `Produk "${productForm.name.trim()}" diperbarui di browser.`,
        });
      } else {
        const baru: CatalogProductRecord = {
          id: `prod-${Date.now()}`,
          ownerId: "tamu",
          storeSlug: storeAktif.slug,
          ...productForm,
          name: productForm.name.trim(),
        };
        const updated = [baru, ...productsTamu];
        setProductsTamu(updated);
        simpanKatalogLokal(storeAktif, updated);
        setFeedbackProduct({
          tipe: "sukses",
          teks: "Produk ditambahkan sementara di browser.",
        });
      }
      resetFormProduk();
      return;
    }

    if (!activeBusiness?.id) {
      setFeedbackProduct({
        tipe: "error",
        teks: "Pilih atau buat profil usaha aktif terlebih dahulu sebelum menambah atau mengubah produk katalog.",
      });
      return;
    }

    setSavingProduct(true);
    try {
      if (editingProductId) {
        await perbaruiProdukKatalogFirestore(editingProductId, productForm);
        setFeedbackProduct({
          tipe: "sukses",
          teks: `Produk "${productForm.name.trim()}" berhasil diperbarui.`,
        });
      } else {
        await tambahProdukKatalogFirestore(
          user.uid,
          activeBusiness.id,
          storeAktif.slug,
          productForm
        );
        setFeedbackProduct({
          tipe: "sukses",
          teks: `Produk "${productForm.name.trim()}" berhasil ditambahkan ke katalog ${activeBusiness.name}.`,
        });
      }
      resetFormProduk();
    } catch (err) {
      setFeedbackProduct({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan produk katalog.",
      });
    } finally {
      setSavingProduct(false);
    }
  }

  async function konfirmasiHapusProduk(id: string) {
    setHapusKonfirmasiId(null);
    if (!isCloudReady || !user) {
      const updated = productsTamu.filter((p) => p.id !== id);
      setProductsTamu(updated);
      simpanKatalogLokal(storeAktif, updated);
      if (editingProductId === id) resetFormProduk();
      return;
    }

    try {
      await hapusProdukKatalogFirestore(id);
      if (editingProductId === id) resetFormProduk();
      setFeedbackProduct({ tipe: "sukses", teks: "Produk dihapus." });
    } catch {
      setFeedbackProduct({ tipe: "error", teks: "Gagal menghapus produk." });
    }
  }

  async function handleSalinTautan() {
    try {
      await navigator.clipboard.writeText(urlEtalase);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  if (!isProActive) {
    return (
      <ProFeatureGate
        icon="store"
        fiturNama="Katalog Digital & QR Code"
        fiturDeskripsi="Buat halaman etalase toko online, tampilkan foto & harga produk, bagikan QR Code, dan terima pesanan langsung ke WhatsApp."
      />
    );
  }

  return (
    <div className="space-y-8">
      <AuthAkunPanel ringkas />
      <PemilihUsahaAktif variant="banner" />

      {/* Bagian 1: Identitas Etalase Toko & QR Code */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSimpanToko}
          className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6 shadow-card lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-3.5">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-forest" />
              <h2 className="font-display text-lg font-semibold text-ink">
                1. Identitas Toko &amp; Tautan Katalog
              </h2>
            </div>
            <label
              htmlFor="toko-publish"
              className="inline-flex cursor-pointer items-center gap-2 font-body text-xs font-semibold text-ink"
            >
              <input
                id="toko-publish"
                type="checkbox"
                checked={storeForm.isPublished}
                onChange={(e) =>
                  setStoreForm((p) => ({ ...p, isPublished: e.target.checked }))
                }
                className="h-4 w-4 rounded border-ink/25 accent-forest"
              />
              <span>Buka untuk Publik</span>
            </label>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="toko-nama"
                className="block font-body text-xs font-semibold text-ink"
              >
                Nama Toko / Usaha *
              </label>
              <input
                id="toko-nama"
                type="text"
                required
                maxLength={120}
                value={storeForm.storeName}
                onChange={(e) => {
                  const nama = e.target.value;
                  setStoreForm((p) => ({
                    ...p,
                    storeName: nama,
                    slug:
                      !storeAktif && !slugDieditManual
                        ? buatSlugDariNama(nama)
                        : p.slug,
                  }));
                }}
                placeholder="Misal: Warung Kopi Kenangan"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="toko-wa"
                className="block font-body text-xs font-semibold text-ink"
              >
                Nomor WhatsApp Order *
              </label>
              <input
                id="toko-wa"
                type="tel"
                required
                maxLength={32}
                value={storeForm.whatsappNumber}
                onChange={(e) =>
                  setStoreForm((p) => ({ ...p, whatsappNumber: e.target.value }))
                }
                placeholder="081234567890"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-mono text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="toko-slug"
              className="block font-body text-xs font-semibold text-ink"
            >
              Alamat Tautan Katalog (/toko/...)
            </label>
            <div className="mt-1.5 flex items-center rounded-xl border border-ink/15 bg-paper px-3 py-2">
              <span className="font-mono text-xs text-muted select-none">
                /toko/
              </span>
              <input
                id="toko-slug"
                type="text"
                required
                maxLength={60}
                disabled={Boolean(storeAktif)}
                value={storeAktif ? storeAktif.slug : storeForm.slug}
                onChange={(e) => {
                  setSlugDieditManual(true);
                  setStoreForm((p) => ({
                    ...p,
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, ""),
                  }));
                }}
                placeholder="warung-kopi-bandung"
                className="ml-1 w-full bg-transparent font-mono text-sm font-semibold text-forest focus:outline-none disabled:opacity-75"
              />
            </div>
            <p className="mt-1 font-body text-[11px] text-muted">
              {storeAktif
                ? "Tautan permanen agar QR Code yang sudah dicetak tidak berubah."
                : "Gunakan huruf kecil dan tanda hubung (tanpa spasi)."}
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="toko-tagline"
                className="block font-body text-xs font-semibold text-ink"
              >
                Deskripsi Singkat / Jam Buka
              </label>
              <input
                id="toko-tagline"
                type="text"
                maxLength={180}
                value={storeForm.tagline}
                onChange={(e) =>
                  setStoreForm((p) => ({ ...p, tagline: e.target.value }))
                }
                placeholder="Buka tiap hari 08.00 - 21.00 WIB"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="toko-alamat"
                className="block font-body text-xs font-semibold text-ink"
              >
                Alamat / Area Pengiriman
              </label>
              <input
                id="toko-alamat"
                type="text"
                maxLength={240}
                value={storeForm.address}
                onChange={(e) =>
                  setStoreForm((p) => ({ ...p, address: e.target.value }))
                }
                placeholder="Kec. Sukajadi, Bandung"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {storeForm.logoData && (
              <div className="h-12 w-12 overflow-hidden rounded-xl border border-ink/15 bg-white p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={storeForm.logoData}
                  alt="Logo toko katalog"
                  className="h-full w-full object-contain"
                />
              </div>
            )}
            <label
              htmlFor="toko-upload-logo"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:bg-paperDark"
            >
              <Upload className="h-3.5 w-3.5 text-forest" />
              <span>
                {storeForm.logoData ? "Ganti Logo Toko" : "Upload Logo Toko"}
              </span>
            </label>
            <input
              id="toko-upload-logo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => void handleUnggahLogoToko(e)}
              className="sr-only"
            />
            {storeForm.logoData && (
              <button
                type="button"
                onClick={() => setStoreForm((p) => ({ ...p, logoData: "" }))}
                className="font-body text-xs text-ledger hover:underline"
              >
                Hapus logo
              </button>
            )}
          </div>

          {feedbackStore && (
            <div
              role={feedbackStore.tipe === "error" ? "alert" : "status"}
              className={`rounded-xl px-3.5 py-2.5 font-body text-xs leading-relaxed ${
                feedbackStore.tipe === "error"
                  ? "border border-ledger/20 bg-ledger/5 text-ledger"
                  : "border border-forest/20 bg-forest-soft text-forest"
              }`}
            >
              {feedbackStore.teks}
            </div>
          )}

          <button
            type="submit"
            disabled={savingStore}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 font-body text-sm font-semibold text-white shadow-sm transition hover:bg-forest-light disabled:opacity-50"
          >
            <Store className="h-4 w-4" />
            <span>
              {savingStore
                ? "Menyimpan..."
                : storeAktif
                ? "Perbarui Profil Etalase"
                : "Buat & Aktifkan Etalase Toko"}
            </span>
          </button>
        </form>

        {/* Panel Kanan Atas: QR Code & Tautan Bagikan */}
        <div className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-forest" />
              <h2 className="font-display text-lg font-semibold text-ink">
                QR Code &amp; Link Bagikan
              </h2>
            </div>
            <span className="font-mono text-[11px] font-semibold text-forest">
              {storeAktif && isCloudReady ? "Aktif" : "Pratinjau"}
            </span>
          </div>

          <div
            id="kartu-qr-katalog"
            className="flex flex-col items-center rounded-2xl border border-ink/10 bg-white p-5 text-center"
          >
            <p className="font-display text-base font-bold text-ink">
              {storeForm.storeName.trim() || "Nama Toko Anda"}
            </p>
            <p className="mt-0.5 font-body text-xs text-muted">
              Scan QR untuk lihat menu &amp; pesan via WhatsApp
            </p>

            <div className="mt-3 rounded-xl border border-ink/10 bg-white p-2">
              {qrDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={qrDataUrl}
                  alt={`QR Code Katalog ${storeForm.storeName || "Toko"}`}
                  className="h-44 w-44 object-contain"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center bg-paperDark/40 text-xs text-muted">
                  Menyiapkan QR...
                </div>
              )}
            </div>

            <p className="mt-3 break-all font-mono text-[11px] font-medium text-forest">
              {urlEtalase}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleSalinTautan()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
            >
              {tersalin ? (
                <>
                  <Check className="h-3.5 w-3.5 text-forest" />
                  <span>Tautan Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Salin Link</span>
                </>
              )}
            </button>

            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`QR-Katalog-${slugAktif}.png`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
              >
                <Download className="h-3.5 w-3.5" />
                <span>PNG QR</span>
              </a>
            )}

            {storeAktif && user && (
              <Link
                href={`/toko/${storeAktif.slug}`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Buka Halaman Katalog Publik</span>
              </Link>
            )}
          </div>

          <div className="border-t border-ink/10 pt-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
              Cetak Poster Meja Kasir (PDF / PNG)
            </p>
            <TombolUnduh
              elementId="kartu-qr-katalog"
              namaFile={`Poster-QR-${slugAktif}-${tanggalHariIniISO()}`}
            />
          </div>
        </div>
      </div>

      {/* Bagian 2: Tambah Produk & Daftar Etalase */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSimpanProduk}
          className="space-y-4 rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6 shadow-card lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-3.5">
            <h2 className="font-display text-lg font-semibold text-ink">
              {editingProductId ? "Edit Produk Katalog" : "2. Tambah Produk"}
            </h2>
            {editingProductId ? (
              <button
                type="button"
                onClick={resetFormProduk}
                className="font-body text-xs font-semibold text-muted hover:text-ink"
              >
                Batal Edit
              </button>
            ) : (
              <span className="font-mono text-xs text-muted">
                {productsAktif.length}
                {!fiturKatalogPenuh && ` / ${BATAS_PRODUK_KATALOG_GRATIS}`} produk
              </span>
            )}
          </div>

          {!editingProductId && masterProducts.length > 0 && (
            <div className="space-y-2 rounded-xl border border-forest/20 bg-forest-soft/50 p-3">
              <label
                htmlFor="katalog-ambil-master"
                className="block font-body text-[11px] font-semibold text-forest-dark"
              >
                Impor / Sinkronkan dari Pusat Data Produk
              </label>
              <select
                id="katalog-ambil-master"
                value={masterPilihan}
                onChange={(e) => pilihDariMasterProduk(e.target.value)}
                className="w-full rounded-lg border border-ink/15 bg-surface px-3 py-2 font-body text-xs text-ink focus:border-forest focus:outline-none"
              >
                <option value="">-- Pilih produk usaha untuk diisi ke formulir --</option>
                {masterProducts.map((mp) => {
                  const sudahDiKatalog = productsCloud.some(
                    (cp) => cp.masterProductId === mp.id
                  );
                  return (
                    <option key={mp.id} value={mp.id}>
                      {mp.name} — {formatRupiah(mp.sellPrice)}/{mp.unit}
                      {sudahDiKatalog ? " (Sudah di katalog)" : ""}
                    </option>
                  );
                })}
              </select>
              {masterPilihan && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={syncingMaster || !storeAktif}
                    onClick={() => void handleTerbitkanLangsungMaster(masterPilihan)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-3 py-1.5 font-body text-[11px] font-semibold text-white transition hover:bg-forest-light disabled:opacity-50"
                  >
                    <span>
                      {syncingMaster
                        ? "Menyinkronkan..."
                        : productsCloud.some(
                            (cp) => cp.masterProductId === masterPilihan
                          )
                        ? "Sinkronkan Perubahan ke Katalog"
                        : "Terbitkan 1-Klik ke Katalog"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => pilihDariMasterProduk("")}
                    className="font-body text-[11px] text-muted underline"
                  >
                    Lepas tautan
                  </button>
                </div>
              )}
            </div>
          )}

          {productForm.masterProductId && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-forest/20 bg-forest-soft px-3 py-1.5 font-body text-[11px] text-forest-dark">
              <span>Tertaut ke Pusat Data Produk (harga jual saja, HPP tidak tampil)</span>
              <button
                type="button"
                onClick={() =>
                  setProductForm((prev) => {
                    const { masterProductId: _removed, ...rest } = prev;
                    void _removed;
                    return rest;
                  })
                }
                className="font-semibold underline"
              >
                Lepas
              </button>
            </div>
          )}

          {/* Upload Foto Produk */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/15 bg-paper">
              {productForm.imageData ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={productForm.imageData}
                  alt="Pratinjau foto produk"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-muted" />
              )}
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="produk-upload-foto"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:bg-paperDark"
              >
                <Upload className="h-3.5 w-3.5 text-forest" />
                <span>
                  {productForm.imageData
                    ? "Ganti Foto Produk"
                    : "Upload Foto Produk"}
                </span>
              </label>
              <input
                id="produk-upload-foto"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void handleUnggahFotoProduk(e)}
                className="sr-only"
              />
              {productForm.imageData ? (
                <button
                  type="button"
                  onClick={() =>
                    setProductForm((p) => ({ ...p, imageData: "" }))
                  }
                  className="block font-body text-xs text-ledger hover:underline"
                >
                  Hapus foto
                </button>
              ) : (
                <p className="font-body text-[11px] text-muted">
                  Opsional. Foto otomatis dikompres agar ringan dibuka di HP pelanggan.
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="produk-nama"
              className="block font-body text-xs font-semibold text-ink"
            >
              Nama Produk *
            </label>
            <input
              id="produk-nama"
              type="text"
              required
              maxLength={120}
              value={productForm.name}
              onChange={(e) =>
                setProductForm((p) => ({ ...p, name: e.target.value }))
              }
              placeholder="Misal: Es Kopi Susu Gula Aren 250ml"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="produk-harga"
                className="block font-body text-xs font-semibold text-ink"
              >
                Harga Jual (Rp) *
              </label>
              <input
                id="produk-harga"
                type="number"
                min={0}
                required
                value={productForm.price || ""}
                onChange={(e) =>
                  setProductForm((p) => ({
                    ...p,
                    price: angkaNonNegatif(e.target.value),
                  }))
                }
                placeholder="15000"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="produk-satuan"
                className="block font-body text-xs font-semibold text-ink"
              >
                Satuan
              </label>
              <input
                id="produk-satuan"
                type="text"
                maxLength={24}
                value={productForm.unit}
                onChange={(e) =>
                  setProductForm((p) => ({ ...p, unit: e.target.value }))
                }
                placeholder="pcs / botol / porsi"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="produk-kategori"
              className="block font-body text-xs font-semibold text-ink"
            >
              Kategori Produk
            </label>
            <select
              id="produk-kategori"
              value={productForm.category}
              onChange={(e) =>
                setProductForm((p) => ({ ...p, category: e.target.value }))
              }
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-body text-sm text-ink focus:border-forest focus:outline-none"
            >
              {KATEGORI_PRODUK_KATALOG.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="produk-deskripsi"
              className="block font-body text-xs font-semibold text-ink"
            >
              Deskripsi / Komposisi (opsional)
            </label>
            <textarea
              id="produk-deskripsi"
              rows={3}
              maxLength={400}
              value={productForm.description}
              onChange={(e) =>
                setProductForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Ceritakan rasa, ukuran porsi, atau keunggulan produk..."
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2 font-body text-sm text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label
              htmlFor="produk-tersedia"
              className="inline-flex cursor-pointer items-center gap-2 font-body text-xs font-medium text-ink"
            >
              <input
                id="produk-tersedia"
                type="checkbox"
                checked={productForm.isAvailable}
                onChange={(e) =>
                  setProductForm((p) => ({
                    ...p,
                    isAvailable: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-forest"
              />
              <span>Stok Tersedia</span>
            </label>

            <label
              htmlFor="produk-publish"
              className="inline-flex cursor-pointer items-center gap-2 font-body text-xs font-medium text-ink"
            >
              <input
                id="produk-publish"
                type="checkbox"
                checked={productForm.isPublished}
                onChange={(e) =>
                  setProductForm((p) => ({
                    ...p,
                    isPublished: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-forest"
              />
              <span>Tampilkan di Etalase</span>
            </label>
          </div>

          {feedbackProduct && (
            <div
              role={feedbackProduct.tipe === "error" ? "alert" : "status"}
              className={`rounded-xl px-3.5 py-2.5 font-body text-xs leading-relaxed ${
                feedbackProduct.tipe === "error"
                  ? "border border-ledger/20 bg-ledger/5 text-ledger"
                  : "border border-forest/20 bg-forest-soft text-forest"
              }`}
            >
              {feedbackProduct.teks}
            </div>
          )}

          <button
            type="submit"
            disabled={savingProduct}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 font-body text-sm font-semibold text-white shadow-sm transition hover:bg-forest-light disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>
              {savingProduct
                ? "Menyimpan..."
                : editingProductId
                ? "Simpan Perubahan Produk"
                : "Tambahkan ke Katalog"}
            </span>
          </button>
        </form>

        {/* Kolom Kanan: Daftar Produk Katalog */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-6 shadow-card">
            <div className="flex flex-col justify-between gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-semibold text-ink">
                Daftar Produk Katalog ({productsAktif.length})
              </h2>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <label htmlFor="cari-produk-katalog" className="sr-only">
                  Cari produk katalog
                </label>
                <input
                  id="cari-produk-katalog"
                  type="search"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari produk..."
                  className="rounded-xl border border-ink/15 bg-paper py-2 pl-8 pr-3 font-body text-xs text-ink focus:border-forest focus:outline-none"
                />
              </div>
            </div>

            {loading ? (
              <div className="mt-5 space-y-3">
                <div className="h-24 animate-pulse rounded-xl bg-paperDark" />
                <div className="h-24 animate-pulse rounded-xl bg-paperDark" />
              </div>
            ) : produkTersaring.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-body text-sm text-muted">
                  {productsAktif.length === 0
                    ? "Belum ada produk di katalog Anda. Isi profil toko di atas lalu tambahkan produk pertama."
                    : "Tidak ada produk yang cocok dengan kata pencarian."}
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                {produkTersaring.map((prod) => {
                  const sedangKonfirmasi = hapusKonfirmasiId === prod.id;
                  const waUrl = buatTautanWhatsAppOrderProduk(
                    {
                      storeName: storeForm.storeName || "Toko",
                      whatsappNumber: storeForm.whatsappNumber || "",
                    },
                    [
                      {
                        name: prod.name,
                        price: prod.price,
                        unit: prod.unit,
                        qty: 1,
                      },
                    ]
                  );

                  return (
                    <div
                      key={prod.id}
                      className="flex flex-col justify-between rounded-xl border border-ink/10 bg-paper/70 p-3.5"
                    >
                      <div className="flex gap-3">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-surface">
                          {prod.imageData ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={prod.imageData}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-display text-lg font-bold text-forest">
                              {prod.name.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted">
                            <span>{prod.category}</span>
                            <span>·</span>
                            <span
                              className={
                                prod.isAvailable
                                  ? "text-forest font-semibold"
                                  : "text-ledger font-semibold"
                              }
                            >
                              {prod.isAvailable ? "Tersedia" : "Habis"}
                            </span>
                            {prod.masterProductId && (
                              <span className="rounded bg-forest-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-forest-dark">
                                Data Produk
                              </span>
                            )}
                          </div>
                          <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-ink">
                            {prod.name}
                          </h3>
                          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-forest">
                            {formatRupiah(prod.price)}{" "}
                            <span className="font-body text-[11px] font-normal text-muted">
                              / {prod.unit}
                            </span>
                          </p>
                        </div>
                      </div>

                      {prod.description && (
                        <p className="mt-2 line-clamp-2 font-body text-xs text-muted">
                          {prod.description}
                        </p>
                      )}

                      {sedangKonfirmasi ? (
                        <div className="mt-3 flex items-center justify-between rounded-lg border border-ledger/20 bg-surface px-3 py-2 text-xs">
                          <span className="text-ledger font-medium">
                            Hapus produk ini?
                          </span>
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => void konfirmasiHapusProduk(prod.id)}
                              className="font-semibold text-ledger underline"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setHapusKonfirmasiId(null)}
                              className="text-muted"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-2.5 text-xs">
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                            {prod.isPublished ? (
                              <>
                                <Eye className="h-3 w-3 text-forest" />
                                <span>Tampil</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" />
                                <span>Tersembunyi</span>
                              </>
                            )}
                          </span>

                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>Tes WA</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingProductId(prod.id);
                              setMasterPilihan(prod.masterProductId || "");
                              setProductForm({
                                name: prod.name,
                                price: prod.price,
                                unit: prod.unit,
                                category: prod.category,
                                description: prod.description,
                                imageData: prod.imageData,
                                isAvailable: prod.isAvailable,
                                isPublished: prod.isPublished,
                                ...(prod.masterProductId
                                  ? { masterProductId: prod.masterProductId }
                                  : {}),
                              });
                            }}
                            className="inline-flex items-center gap-1 font-medium text-ink hover:text-forest"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setHapusKonfirmasiId(prod.id)}
                            aria-label={`Hapus produk ${prod.name}`}
                            className="ml-auto text-muted hover:text-ledger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!fiturKatalogPenuh && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-forest/25 bg-forest-soft px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-forest-dark">
                {bolehTambahProduk ? (
                  <Crown className="h-4 w-4 shrink-0 text-forest" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0 text-forest" />
                )}
                <span>
                  Etalase Gratis mencakup hingga {BATAS_PRODUK_KATALOG_GRATIS}{" "}
                  produk aktif. Upgrade ke <strong>CuanKit Pro</strong> untuk
                  jumlah produk tanpa batas.
                </span>
              </div>
              <Link
                href="/paket"
                className="shrink-0 font-body text-xs font-semibold text-forest underline"
              >
                Lihat Paket
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
