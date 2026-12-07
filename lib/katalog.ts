import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";
import { normalisasiNomorWAIndonesia } from "@/lib/nota";
import { sanitasiImageDataUrl } from "@/lib/paket";

export const BATAS_PRODUK_KATALOG_GRATIS = 8;

export const KATEGORI_PRODUK_KATALOG = [
  "Makanan",
  "Minuman",
  "Jajanan",
  "Paket Hemat",
  "Bahan Pokok",
  "Fashion",
  "Jasa",
  "Lainnya",
];

export interface CatalogStoreInput {
  slug: string;
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  address: string;
  logoData: string;
  isPublished: boolean;
}

export interface CatalogStoreRecord extends CatalogStoreInput {
  id: string;
  ownerId: string;
  businessId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CatalogProductInput {
  name: string;
  price: number;
  unit: string;
  category: string;
  description: string;
  imageData: string;
  isAvailable: boolean;
  isPublished: boolean;
  masterProductId?: string;
}

export interface CatalogProductRecord extends CatalogProductInput {
  id: string;
  ownerId: string;
  businessId?: string;
  storeSlug: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function buatSlugDariNama(raw: string): string {
  const clean = raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  if (clean.length >= 3) return clean;
  if (clean.length > 0) return `${clean}-umkm`;
  return "toko-umkm";
}

export async function kompresFotoProduk(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Pilih file foto (PNG, JPG, atau WebP).");
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error("Ukuran foto maksimal 6 MB.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Format foto tidak didukung."));
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser tidak mendukung pemrosesan foto."));
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        if (dataUrl.length > 145000) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.62);
        }
        if (dataUrl.length > 155000) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.45);
        }
        if (dataUrl.length > 158000) {
          reject(new Error("Foto produk terlalu besar setelah dikompres."));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function sanitasiStoreInput(input: CatalogStoreInput): CatalogStoreInput {
  const slug = buatSlugDariNama(input.slug);
  const storeName = input.storeName.trim().slice(0, 120);
  if (!storeName) throw new Error("Nama toko wajib diisi.");

  const waDigits = input.whatsappNumber.replace(/\D/g, "");
  if (waDigits.length < 6) {
    throw new Error("Nomor WhatsApp toko wajib diisi minimal 6 digit agar tombol pesan berfungsi.");
  }

  return {
    slug,
    storeName,
    tagline: input.tagline.trim().slice(0, 180),
    whatsappNumber: input.whatsappNumber.trim().slice(0, 32),
    address: input.address.trim().slice(0, 240),
    logoData: sanitasiImageDataUrl(input.logoData, 120000),
    isPublished: Boolean(input.isPublished),
  };
}

function sanitasiMasterProductId(raw?: string): string {
  const clean = (raw || "").trim().slice(0, 128);
  return /^[a-zA-Z0-9_-]+$/.test(clean) ? clean : "";
}

export function filterKatalogByUsaha<T extends { businessId?: string }>(
  daftar: T[],
  businessId: string | null | undefined
): T[] {
  if (!businessId) return [];
  return daftar.filter((item) => item.businessId === businessId);
}

function sanitasiProductInput(input: CatalogProductInput): CatalogProductInput {
  const name = input.name.trim().slice(0, 120);
  if (!name) throw new Error("Nama produk wajib diisi.");
  const masterProductId = sanitasiMasterProductId(input.masterProductId);

  return {
    name,
    price: Math.min(1000000000, Math.max(0, Math.round(Number(input.price) || 0))),
    unit: input.unit.trim().slice(0, 24) || "pcs",
    category: input.category.trim().slice(0, 50) || "Lainnya",
    description: input.description.trim().slice(0, 400),
    imageData: sanitasiImageDataUrl(input.imageData, 160000),
    isAvailable: Boolean(input.isAvailable),
    isPublished: Boolean(input.isPublished),
    ...(masterProductId ? { masterProductId } : {}),
  };
}

export async function simpanTokoKatalogFirestore(
  uid: string,
  businessId: string,
  input: CatalogStoreInput,
  existingStore: CatalogStoreRecord | null
): Promise<CatalogStoreRecord> {
  const cleanBusinessId = (businessId || "").trim();
  if (!cleanBusinessId) {
    throw new Error("Pilih atau buat profil usaha aktif terlebih dahulu sebelum mengatur etalase katalog.");
  }
  const clean = sanitasiStoreInput(input);

  if (existingStore) {
    const path = `catalogStores/${existingStore.slug}`;
    try {
      await updateDoc(doc(db, "catalogStores", existingStore.slug), {
        storeName: clean.storeName,
        tagline: clean.tagline,
        whatsappNumber: clean.whatsappNumber,
        address: clean.address,
        logoData: clean.logoData,
        isPublished: clean.isPublished,
        updatedAt: serverTimestamp(),
      });
      return {
        ...existingStore,
        ...clean,
        slug: existingStore.slug,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  // Cek apakah slug sudah dipakai toko lain sebelum membuat
  const targetSlug = clean.slug;
  const storeRef = doc(db, "catalogStores", targetSlug);
  try {
    const existingSnap = await getDoc(storeRef);
    if (existingSnap.exists()) {
      throw new Error(
        `Tautan "/toko/${targetSlug}" sudah dipakai usaha lain. Silakan tambahkan kata atau kota agar unik.`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes("sudah dipakai")) {
      throw err;
    }
    // Jika gagal get karena tidak published milik orang lain -> berarti slug memang sudah ada
    throw new Error(
      `Tautan "/toko/${targetSlug}" tidak tersedia atau sudah dipakai. Coba ubah sedikit tautan toko Anda.`
    );
  }

  const payload = {
    ownerId: uid,
    businessId: cleanBusinessId,
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(storeRef, payload);
    return {
      id: targetSlug,
      ownerId: uid,
      businessId: cleanBusinessId,
      ...clean,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `catalogStores/${targetSlug}`);
  }
}

export async function tambahProdukKatalogFirestore(
  uid: string,
  businessId: string,
  storeSlug: string,
  input: CatalogProductInput
): Promise<string> {
  const cleanBusinessId = (businessId || "").trim();
  if (!cleanBusinessId) {
    throw new Error("Pilih atau buat profil usaha aktif terlebih dahulu sebelum menambah produk katalog.");
  }
  const clean = sanitasiProductInput(input);
  const ref = doc(collection(db, "catalogProducts"));
  const batch = writeBatch(db);

  batch.set(ref, {
    ownerId: uid,
    businessId: cleanBusinessId,
    storeSlug,
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return ref.id;
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `catalogProducts/${ref.id}`
    );
  }
}

export async function perbaruiProdukKatalogFirestore(
  productId: string,
  input: CatalogProductInput
): Promise<void> {
  const clean = sanitasiProductInput(input);
  const path = `catalogProducts/${productId}`;
  try {
    await updateDoc(doc(db, "catalogProducts", productId), {
      name: clean.name,
      price: clean.price,
      unit: clean.unit,
      category: clean.category,
      description: clean.description,
      imageData: clean.imageData,
      isAvailable: clean.isAvailable,
      isPublished: clean.isPublished,
      ...(clean.masterProductId ? { masterProductId: clean.masterProductId } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function hapusProdukKatalogFirestore(
  productId: string
): Promise<void> {
  const path = `catalogProducts/${productId}`;
  try {
    await deleteDoc(doc(db, "catalogProducts", productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function muatTokoPublikFirestore(slug: string): Promise<{
  store: CatalogStoreRecord | null;
  products: CatalogProductRecord[];
}> {
  const cleanSlug = buatSlugDariNama(slug);
  const storePath = `catalogStores/${cleanSlug}`;

  let store: CatalogStoreRecord | null = null;
  try {
    const snap = await getDoc(doc(db, "catalogStores", cleanSlug));
    if (!snap.exists()) {
      return { store: null, products: [] };
    }
    store = {
      id: snap.id,
      ...(snap.data() as Omit<CatalogStoreRecord, "id">),
    };
  } catch {
    // Jika belum dipublikasikan (isPublished == false) dan bukan pemilik -> null
    return { store: null, products: [] };
  }

  try {
    const q = query(
      collection(db, "catalogProducts"),
      where("storeSlug", "==", cleanSlug),
      where("isPublished", "==", true),
      limit(150)
    );
    const snap = await getDocs(q);
    const products = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CatalogProductRecord, "id">),
    }));
    products.sort((a, b) => a.name.localeCompare(b.name, "id"));
    return { store, products };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `${storePath}/products`);
  }
}

export function buatTautanWhatsAppOrderProduk(
  store: { storeName: string; whatsappNumber: string },
  items: { name: string; price: number; unit: string; qty: number }[],
  namaPembeli?: string
): string {
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const baris = items
    .map(
      (i, idx) =>
        `${idx + 1}. *${i.name}* (${i.qty} ${i.unit}) — ${formatRupiah(
          i.price * i.qty
        )}`
    )
    .join("\n");

  const pesan = [
    `Halo *${store.storeName}*, saya ingin memesan dari Katalog Digital:`,
    namaPembeli?.trim() ? `Pemesan: ${namaPembeli.trim()}` : null,
    "",
    baris,
    "",
    `*Estimasi Total: ${formatRupiah(total)}*`,
    "Mohon konfirmasi ketersediaan dan total ongkirnya ya. Terima kasih!",
  ]
    .filter((v) => v !== null)
    .join("\n");

  const phone = normalisasiNomorWAIndonesia(store.whatsappNumber);
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(pesan)}`;
}

const LOCAL_STORE_KEY = "cuankit_katalog_toko_tamu_v1";
const LOCAL_PRODUCTS_KEY = "cuankit_katalog_produk_tamu_v1";

export function bacaKatalogLokal(): {
  store: CatalogStoreRecord | null;
  products: CatalogProductRecord[];
} {
  if (typeof window === "undefined") return { store: null, products: [] };
  try {
    const rawStore = window.localStorage.getItem(LOCAL_STORE_KEY);
    const rawProducts = window.localStorage.getItem(LOCAL_PRODUCTS_KEY);
    return {
      store: rawStore ? (JSON.parse(rawStore) as CatalogStoreRecord) : null,
      products: rawProducts
        ? (JSON.parse(rawProducts) as CatalogProductRecord[])
        : [],
    };
  } catch {
    return { store: null, products: [] };
  }
}

export function simpanKatalogLokal(
  store: CatalogStoreRecord | null,
  products: CatalogProductRecord[]
) {
  if (typeof window === "undefined") return;
  try {
    if (store) {
      window.localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(store));
    }
    window.localStorage.setItem(
      LOCAL_PRODUCTS_KEY,
      JSON.stringify(products.slice(0, 30))
    );
  } catch {
    // Abaikan jika kuota localStorage penuh
  }
}
