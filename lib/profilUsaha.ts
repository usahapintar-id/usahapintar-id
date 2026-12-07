import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { sanitasiImageDataUrl } from "@/lib/paket";

export const KATEGORI_USAHA_UMUM = [
  "Kuliner & Minuman",
  "Kue, Bakery & Camilan",
  "Toko Kelontong & Retail",
  "Fashion & Aksesori",
  "Jasa & Layanan",
  "Kerajinan & Kreatif",
  "Online Shop & Reseller",
  "Pertanian & Peternakan",
  "Lainnya",
] as const;

export interface BusinessProfileInput {
  name: string;
  category: string;
  description: string;
  address: string;
  phone: string;
  logoData: string;
  startedAt: string; // "" or YYYY-MM-DD
  isActive: boolean;
}

export interface BusinessProfileRecord extends BusinessProfileInput {
  id: string;
  ownerId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function normalisasiTanggalMulaiUsaha(nilai: string): string {
  const clean = (nilai || "").trim();
  if (!clean) return "";
  if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(clean)) return clean;
  return "";
}

export function sanitasiBusinessProfileInput(
  input: BusinessProfileInput
): BusinessProfileInput {
  const name = (input.name || "").trim().slice(0, 120);
  if (!name) {
    throw new Error("Nama usaha wajib diisi.");
  }
  const category = (input.category || "").trim().slice(0, 60) || "Lainnya";

  return {
    name,
    category,
    description: (input.description || "").trim().slice(0, 300),
    address: (input.address || "").trim().slice(0, 240),
    phone: (input.phone || "").trim().slice(0, 32),
    logoData: sanitasiImageDataUrl(input.logoData, 120000),
    startedAt: normalisasiTanggalMulaiUsaha(input.startedAt),
    isActive: Boolean(input.isActive),
  };
}

export function buatIdUsahaUtamaBawaan(uid: string): string {
  const safe = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 96) || "user";
  return `biz_${safe}_utama`;
}

export function pilihUsahaAktifDariDaftar(
  businesses: BusinessProfileRecord[],
  activeBusinessId?: string | null
): BusinessProfileRecord | null {
  if (!businesses.length) return null;
  if (activeBusinessId) {
    const exact = businesses.find((b) => b.id === activeBusinessId);
    if (exact) return exact;
  }
  const activeFirst = businesses.find((b) => b.isActive);
  return activeFirst ?? businesses[0] ?? null;
}

export async function buatProfilUsahaFirestore(params: {
  uid: string;
  input: BusinessProfileInput;
  setSebagaiAktif?: boolean;
  customId?: string;
}): Promise<string> {
  const { uid, input, setSebagaiAktif = true, customId } = params;
  const clean = sanitasiBusinessProfileInput(input);
  const bizRef = customId
    ? doc(db, "businesses", customId)
    : doc(collection(db, "businesses"));
  const userRef = doc(db, "users", uid);
  const batch = writeBatch(db);

  batch.set(bizRef, {
    id: bizRef.id,
    ownerId: uid,
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (setSebagaiAktif) {
    batch.update(userRef, {
      activeBusinessId: bizRef.id,
      businessName: clean.name,
      businessPhone: clean.phone,
      businessAddress: clean.address,
      businessLogoData: clean.logoData,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return bizRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `businesses/${bizRef.id}`);
  }
}

export async function perbaruiProfilUsahaFirestore(params: {
  uid: string;
  businessId: string;
  input: BusinessProfileInput;
  isCurrentActive?: boolean;
}): Promise<void> {
  const { uid, businessId, input, isCurrentActive = false } = params;
  const clean = sanitasiBusinessProfileInput(input);
  const bizRef = doc(db, "businesses", businessId);
  const batch = writeBatch(db);

  batch.update(bizRef, {
    name: clean.name,
    category: clean.category,
    description: clean.description,
    address: clean.address,
    phone: clean.phone,
    logoData: clean.logoData,
    startedAt: clean.startedAt,
    isActive: clean.isActive,
    updatedAt: serverTimestamp(),
  });

  if (isCurrentActive) {
    batch.update(doc(db, "users", uid), {
      businessName: clean.name,
      businessPhone: clean.phone,
      businessAddress: clean.address,
      businessLogoData: clean.logoData,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `businesses/${businessId}`);
  }
}

export async function ubahStatusAktifProfilUsahaFirestore(
  businessId: string,
  isActive: boolean
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, "businesses", businessId), {
      isActive: Boolean(isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function setUsahaAktifFirestore(
  uid: string,
  business: BusinessProfileRecord
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, "users", uid), {
      activeBusinessId: business.id,
      businessName: business.name.trim().slice(0, 120),
      businessPhone: business.phone.trim().slice(0, 32),
      businessAddress: business.address.trim().slice(0, 240),
      businessLogoData: sanitasiImageDataUrl(business.logoData, 120000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function cekProdukTerkaitUsahaFirestore(
  uid: string,
  businessId: string
): Promise<number> {
  try {
    const q = query(
      collection(db, "businessProducts"),
      where("ownerId", "==", uid),
      where("businessId", "==", businessId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.size;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "businessProducts");
  }
}

export async function hapusProfilUsahaFirestore(params: {
  uid: string;
  businessId: string;
  remainingBusinesses: BusinessProfileRecord[];
  activeBusinessId?: string | null;
}): Promise<void> {
  const { uid, businessId, remainingBusinesses, activeBusinessId } = params;
  const jumlahProduk = await cekProdukTerkaitUsahaFirestore(uid, businessId);
  if (jumlahProduk > 0) {
    throw new Error(
      `Usaha ini masih memiliki ${jumlahProduk} produk di Pusat Data Produk. Demi perlindungan data, hapus produk terkait terlebih dahulu atau ubah status usaha menjadi Nonaktif.`
    );
  }

  const batch = writeBatch(db);
  batch.delete(doc(db, "businesses", businessId));

  if (activeBusinessId === businessId) {
    const kandidatLain = remainingBusinesses.filter((b) => b.id !== businessId);
    const pengganti = pilihUsahaAktifDariDaftar(kandidatLain, null);
    if (pengganti) {
      batch.update(doc(db, "users", uid), {
        activeBusinessId: pengganti.id,
        businessName: pengganti.name.trim().slice(0, 120),
        businessPhone: pengganti.phone.trim().slice(0, 32),
        businessAddress: pengganti.address.trim().slice(0, 240),
        businessLogoData: sanitasiImageDataUrl(pengganti.logoData, 120000),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(doc(db, "users", uid), {
        activeBusinessId: "",
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `businesses/${businessId}`);
  }
}

export async function imporProfilUsahaDariAkunLamaFirestore(params: {
  uid: string;
  legacy: {
    businessName?: string;
    businessPhone?: string;
    businessAddress?: string;
    businessLogoData?: string;
    displayName?: string;
  };
  existingBusinesses: BusinessProfileRecord[];
}): Promise<string | null> {
  const { uid, legacy, existingBusinesses } = params;
  const namaLama = (legacy.businessName || "").trim();
  if (!namaLama || existingBusinesses.length > 0) {
    return null;
  }

  const defaultId = buatIdUsahaUtamaBawaan(uid);
  return buatProfilUsahaFirestore({
    uid,
    customId: defaultId,
    setSebagaiAktif: true,
    input: {
      name: namaLama,
      category: "Lainnya",
      description: "Profil usaha utama hasil sinkronisasi dari identitas toko sebelumnya.",
      address: legacy.businessAddress || "",
      phone: legacy.businessPhone || "",
      logoData: legacy.businessLogoData || "",
      startedAt: "",
      isActive: true,
    },
  });
}
