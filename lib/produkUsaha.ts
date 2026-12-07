import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { sanitasiImageDataUrl } from "@/lib/paket";

export const KATEGORI_PRODUK_UMUM = [
  "Makanan",
  "Minuman",
  "Jajanan & Camilan",
  "Paket Hemat",
  "Produk Jadi",
  "Bahan Pokok",
  "Fashion",
  "Jasa & Layanan",
  "Lainnya",
] as const;

export const SATUAN_PRODUK_UMUM = [
  "pcs",
  "porsi",
  "cup",
  "bungkus",
  "botol",
  "kotak",
  "paket",
  "kg",
  "gram",
  "liter",
  "jam",
  "sesi",
] as const;

export interface BusinessProductInput {
  name: string;
  sku: string;
  category: string;
  unit: string;
  hpp: number;
  sellPrice: number;
  description: string;
  imageData: string;
  isActive: boolean;
}

export interface BusinessProductRecord extends BusinessProductInput {
  id: string;
  ownerId: string;
  businessId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function sanitasiBusinessProductInput(
  input: BusinessProductInput
): BusinessProductInput {
  const name = (input.name || "").trim().slice(0, 120);
  if (!name) {
    throw new Error("Nama produk wajib diisi.");
  }

  const hpp = Math.min(1000000000, Math.max(0, Number(input.hpp) || 0));
  const sellPrice = Math.min(1000000000, Math.max(0, Number(input.sellPrice) || 0));

  return {
    name,
    sku: (input.sku || "").trim().slice(0, 40),
    category: (input.category || "").trim().slice(0, 50) || "Lainnya",
    unit: (input.unit || "").trim().slice(0, 24) || "pcs",
    hpp: Math.round(hpp),
    sellPrice: Math.round(sellPrice),
    description: (input.description || "").trim().slice(0, 400),
    imageData: sanitasiImageDataUrl(input.imageData, 160000),
    isActive: Boolean(input.isActive),
  };
}

export function filterProdukUntukUsaha(
  products: BusinessProductRecord[],
  businessId: string | null | undefined
): BusinessProductRecord[] {
  if (!businessId) return [];
  return products.filter((p) => p.businessId === businessId);
}

export function hitungMarginProduk(hpp: number, sellPrice: number) {
  const safeHpp = Math.max(0, Number(hpp) || 0);
  const safeSell = Math.max(0, Number(sellPrice) || 0);
  const labaUnit = safeSell - safeHpp;
  const marginPersen =
    safeSell > 0 ? Math.round((labaUnit / safeSell) * 1000) / 10 : 0;
  const markupPersen =
    safeHpp > 0 ? Math.round((labaUnit / safeHpp) * 1000) / 10 : 0;

  return {
    labaUnit,
    marginPersen,
    markupPersen,
  };
}

export async function tambahProdukUsahaFirestore(params: {
  uid: string;
  businessId: string;
  input: BusinessProductInput;
}): Promise<string> {
  const { uid, businessId, input } = params;
  if (!businessId.trim()) {
    throw new Error("Pilih atau buat profil usaha terlebih dahulu sebelum menambah produk.");
  }
  const clean = sanitasiBusinessProductInput(input);
  const prodRef = doc(collection(db, "businessProducts"));

  try {
    await setDoc(prodRef, {
      id: prodRef.id,
      ownerId: uid,
      businessId: businessId.trim(),
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return prodRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `businessProducts/${prodRef.id}`);
  }
}

export async function perbaruiProdukUsahaFirestore(
  productId: string,
  input: BusinessProductInput
): Promise<void> {
  const clean = sanitasiBusinessProductInput(input);
  const path = `businessProducts/${productId}`;
  try {
    await updateDoc(doc(db, "businessProducts", productId), {
      name: clean.name,
      sku: clean.sku,
      category: clean.category,
      unit: clean.unit,
      hpp: clean.hpp,
      sellPrice: clean.sellPrice,
      description: clean.description,
      imageData: clean.imageData,
      isActive: clean.isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function ubahStatusProdukUsahaFirestore(
  productId: string,
  isActive: boolean
): Promise<void> {
  const path = `businessProducts/${productId}`;
  try {
    await updateDoc(doc(db, "businessProducts", productId), {
      isActive: Boolean(isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function hapusProdukUsahaFirestore(productId: string): Promise<void> {
  const path = `businessProducts/${productId}`;
  try {
    await deleteDoc(doc(db, "businessProducts", productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function eksporCSVProdukUsaha(
  products: BusinessProductRecord[],
  namaUsaha: string
) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const header = [
    "Nama Produk",
    "SKU",
    "Kategori",
    "Satuan",
    "HPP (Rp)",
    "Harga Jual (Rp)",
    "Laba / Unit (Rp)",
    "Margin (%)",
    "Status",
    "Deskripsi",
  ];
  const rows = products.map((p) => {
    const m = hitungMarginProduk(p.hpp, p.sellPrice);
    return [
      p.name,
      p.sku || "-",
      p.category,
      p.unit,
      p.hpp,
      p.sellPrice,
      m.labaUnit,
      m.marginPersen,
      p.isActive ? "Aktif" : "Nonaktif",
      p.description || "-",
    ];
  });
  const csv =
    "\uFEFF" +
    [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const slugNama =
    (namaUsaha || "usaha")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "usaha";
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `produk-${slugNama}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
