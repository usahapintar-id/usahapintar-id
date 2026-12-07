import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import type { CashTransactionInput, MetodeKas } from "@/lib/bukuKas";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import type { CatalogProductInput } from "@/lib/katalog";
import {
  hitungRingkasanNota,
  sanitasiNotaPayload,
  type InvoiceRecord,
  type ItemNota,
  type NotaFormInput,
} from "@/lib/nota";
import { tanggalHariIniISO } from "@/lib/paket";
import type { BusinessProductInput, BusinessProductRecord } from "@/lib/produkUsaha";
import type { BusinessProfileRecord } from "@/lib/profilUsaha";
import type { InventoryItemInput, InventoryItemRecord } from "@/lib/stok";
import type { DebtRecordInput } from "@/lib/utangPiutang";

// Kontrak, adapter, dan transaksi atomik integrasi lintas fitur CuanKit Fase 2.

export interface KonteksUsahaAktif {
  businessId: string;
  businessName: string;
  businessCategory: string;
  businessPhone: string;
  businessAddress: string;
  businessLogoData: string;
}

export function dariProfilUsahaKeKonteks(
  business: BusinessProfileRecord | null | undefined
): KonteksUsahaAktif | null {
  if (!business) return null;
  return {
    businessId: business.id,
    businessName: business.name,
    businessCategory: business.category,
    businessPhone: business.phone,
    businessAddress: business.address,
    businessLogoData: business.logoData,
  };
}

// 1. Adapter Kalkulator HPP -> Pusat Data Produk
export function dariHppKeProdukInput(params: {
  name: string;
  category?: string;
  unit?: string;
  hppPerUnit: number;
  sellPrice: number;
  description?: string;
  sku?: string;
}): BusinessProductInput {
  return {
    name: params.name.trim().slice(0, 120),
    sku: (params.sku || "").trim().slice(0, 40),
    category: (params.category || "Produk Jadi").trim().slice(0, 50),
    unit: (params.unit || "pcs").trim().slice(0, 24) || "pcs",
    hpp: Math.max(0, Math.round(params.hppPerUnit || 0)),
    sellPrice: Math.max(0, Math.round(params.sellPrice || 0)),
    description: (params.description || "").trim().slice(0, 400),
    imageData: "",
    isActive: true,
  };
}

// 2. Adapter Data Produk -> Item Generator Nota
export function dariProdukKeItemNota(
  product: Pick<BusinessProductRecord, "name" | "sellPrice"> & { id?: string },
  qty = 1,
  inventoryItemId?: string
): ItemNota {
  const masterProductId = product.id?.trim();
  const invId = inventoryItemId?.trim();
  return {
    nama: product.name,
    qty: Math.max(0.01, Number(qty) || 1),
    harga: Math.max(0, Math.round(product.sellPrice || 0)),
    ...(masterProductId ? { masterProductId } : {}),
    ...(invId ? { inventoryItemId: invId } : {}),
  };
}

// 3. Adapter Data Produk -> Manajemen Stok
export function dariProdukKeStokInput(
  product: Pick<
    BusinessProductRecord,
    "name" | "sku" | "unit" | "category" | "hpp" | "sellPrice"
  > & { id?: string },
  stockAwal = 0,
  minStock = 5
): InventoryItemInput {
  return {
    name: product.name,
    sku: product.sku || "",
    unit: product.unit || "pcs",
    category: product.category || "Produk Jadi",
    costPrice: Math.max(0, Math.round(product.hpp || 0)),
    sellPrice: Math.max(0, Math.round(product.sellPrice || 0)),
    stock: Math.max(0, Number(stockAwal) || 0),
    minStock: Math.max(0, Number(minStock) || 0),
    ...(product.id ? { masterProductId: product.id } : {}),
  };
}

// 4. Adapter Data Produk -> Katalog Digital (tidak pernah mengekspor HPP)
export function dariProdukKeKatalogInput(
  product: Pick<
    BusinessProductRecord,
    "name" | "sellPrice" | "unit" | "category" | "description" | "imageData" | "isActive"
  > & { id?: string }
): CatalogProductInput {
  return {
    name: product.name,
    price: Math.max(0, Math.round(product.sellPrice || 0)),
    unit: product.unit || "pcs",
    category: product.category || "Lainnya",
    description: product.description || "",
    imageData: product.imageData || "",
    isAvailable: Boolean(product.isActive),
    isPublished: Boolean(product.isActive),
    ...(product.id ? { masterProductId: product.id } : {}),
  };
}

// 5. Adapter Produk / Penjualan -> Buku Kas
export function dariProdukKeKasMasukInput(params: {
  product: Pick<BusinessProductRecord, "name" | "sellPrice">;
  qty: number;
  date: string;
  paymentMethod?: MetodeKas;
  businessId?: string;
}): CashTransactionInput & { businessId?: string } {
  const qtyAman = Math.max(1, Number(params.qty) || 1);
  const nominal = Math.max(0, Math.round((params.product.sellPrice || 0) * qtyAman));
  return {
    type: "masuk",
    amount: nominal,
    category: "Penjualan Harian",
    date: params.date,
    paymentMethod: params.paymentMethod || "tunai",
    description: `Penjualan ${params.product.name} (${qtyAman}x)`,
    ...(params.businessId ? { businessId: params.businessId } : {}),
  };
}

// 6. Helper penanda konteks usaha pada catatan transaksi / utang-piutang
export function tandaiDokumenDenganUsaha<T extends object>(
  payload: T,
  businessId?: string | null
): T & { businessId?: string } {
  if (!businessId) return payload;
  return {
    ...payload,
    businessId,
  };
}

export function dariUtangDenganKonteksUsaha(
  input: DebtRecordInput,
  businessId?: string | null
): DebtRecordInput & { businessId?: string } {
  return tandaiDokumenDenganUsaha(input, businessId);
}

// 7. Perencanaan & Transaksi Atomik Generator Nota -> Buku Kas, Utang-Piutang, & Stok
export interface OpsiIntegrasiNota {
  catatKeBukuKas: boolean;
  buatPiutangOtomatis: boolean;
  potongStokOtomatis: boolean;
  jatuhTempoPiutang?: string;
}

export interface RencanaIntegrasiNota {
  nominalKasMasuk: number;
  metodeKas: MetodeKas;
  nominalPiutang: number;
  perluBuatKas: boolean;
  perluBuatPiutang: boolean;
  perluPotongStok: boolean;
  kebutuhanStok: Array<{ inventoryItemId: string; qty: number }>;
}

export interface HasilSimpanNotaTerintegrasi {
  invoiceId: string;
  linkedTransactionId: string;
  linkedDebtId: string;
  stockDeducted: boolean;
  dibuatKasBaru: boolean;
  dibuatPiutangBaru: boolean;
  stokDipotongCount: number;
}

export function rencanakanIntegrasiNota(params: {
  items: ItemNota[];
  discountAmount: number;
  shippingFee: number;
  paidAmount: number;
  paymentMethod: NotaFormInput["paymentMethod"];
  existingInvoice?: Pick<
    InvoiceRecord,
    "linkedTransactionId" | "linkedDebtId" | "stockDeducted"
  > | null;
  opsi: OpsiIntegrasiNota;
}): RencanaIntegrasiNota {
  const { items, discountAmount, shippingFee, paidAmount, paymentMethod, existingInvoice, opsi } = params;
  const ringkasan = hitungRingkasanNota(items, discountAmount, shippingFee, paidAmount);

  const nominalKasMasuk = Math.min(ringkasan.totalAmount, Math.round(ringkasan.dibayar));
  const nominalPiutang = Math.round(ringkasan.sisaTagihan);

  const sudahAdaKas = Boolean(existingInvoice?.linkedTransactionId?.trim());
  const sudahAdaPiutang = Boolean(existingInvoice?.linkedDebtId?.trim());
  const sudahPotongStok = Boolean(existingInvoice?.stockDeducted);

  const perluBuatKas = Boolean(opsi.catatKeBukuKas) && nominalKasMasuk > 0 && !sudahAdaKas;
  const perluBuatPiutang = Boolean(opsi.buatPiutangOtomatis) && nominalPiutang > 0 && !sudahAdaPiutang;

  const mapStok = new Map<string, number>();
  if (opsi.potongStokOtomatis && !sudahPotongStok) {
    for (const item of items) {
      const invId = item.inventoryItemId?.trim();
      const qty = Math.max(0, Number(item.qty) || 0);
      if (invId && qty > 0) {
        mapStok.set(invId, (mapStok.get(invId) || 0) + qty);
      }
    }
  }

  const kebutuhanStok = Array.from(mapStok.entries()).map(([inventoryItemId, qty]) => ({
    inventoryItemId,
    qty,
  }));

  const metodeKas: MetodeKas = paymentMethod === "tempo" ? "lainnya" : paymentMethod;

  return {
    nominalKasMasuk,
    metodeKas,
    nominalPiutang,
    perluBuatKas,
    perluBuatPiutang,
    perluPotongStok: kebutuhanStok.length > 0,
    kebutuhanStok,
  };
}

export async function simpanNotaTerintegrasiFirestore(params: {
  uid: string;
  businessId: string;
  existingInvoice?: InvoiceRecord | null;
  input: NotaFormInput;
  currentMonthKey: string;
  currentCountThisMonth: number;
  opsi: OpsiIntegrasiNota;
}): Promise<HasilSimpanNotaTerintegrasi> {
  const {
    uid,
    businessId,
    existingInvoice = null,
    input,
    currentMonthKey,
    currentCountThisMonth,
    opsi,
  } = params;

  const cleanBusinessId = (businessId || "").trim();
  if (!cleanBusinessId) {
    throw new Error("Pilih atau buat profil usaha aktif terlebih dahulu sebelum menyimpan nota.");
  }

  const payload = sanitasiNotaPayload(input, uid);
  const rencana = rencanakanIntegrasiNota({
    items: payload.items,
    discountAmount: payload.discountAmount,
    shippingFee: payload.shippingFee,
    paidAmount: payload.paidAmount,
    paymentMethod: payload.paymentMethod,
    existingInvoice,
    opsi,
  });

  const dueDateBersih =
    opsi.jatuhTempoPiutang && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(opsi.jatuhTempoPiutang)
      ? opsi.jatuhTempoPiutang
      : "";

  const invoiceRef = existingInvoice
    ? doc(db, "invoices", existingInvoice.id)
    : doc(collection(db, "invoices"));
  const userRef = doc(db, "users", uid);

  try {
    return await runTransaction(db, async (tx) => {
      // Phase 1: SEMUA READ HARUS SEBELUM WRITE
      let serverMonthKey = currentMonthKey;
      let serverCount = currentCountThisMonth;
      let prevLinkedTx = existingInvoice?.linkedTransactionId?.trim() || "";
      let prevLinkedDebt = existingInvoice?.linkedDebtId?.trim() || "";
      let prevStockDeducted = Boolean(existingInvoice?.stockDeducted);

      if (!existingInvoice) {
        const userSnap = await tx.get(userRef);
        if (userSnap.exists()) {
          const uData = userSnap.data() as {
            invoiceMonthKey?: string;
            invoiceCountThisMonth?: number;
          };
          if (typeof uData.invoiceMonthKey === "string") {
            serverMonthKey = uData.invoiceMonthKey;
          }
          if (typeof uData.invoiceCountThisMonth === "number") {
            serverCount = uData.invoiceCountThisMonth;
          }
        }
      } else {
        const invDocSnap = await tx.get(invoiceRef);
        if (!invDocSnap.exists()) {
          throw new Error("Dokumen nota tidak ditemukan di cloud.");
        }
        const curInv = invDocSnap.data() as InvoiceRecord;
        if (curInv.recordStatus === "batal") {
          throw new Error("Nota berstatus batal sudah terkunci dan tidak dapat diperbarui.");
        }
        prevLinkedTx = (curInv.linkedTransactionId || "").trim();
        prevLinkedDebt = (curInv.linkedDebtId || "").trim();
        prevStockDeducted = Boolean(curInv.stockDeducted);
      }

      const stokSnapshots: Array<{
        ref: ReturnType<typeof doc>;
        qtyNeeded: number;
        data: InventoryItemRecord;
      }> = [];

      const shouldDeductNow = rencana.perluPotongStok && !prevStockDeducted;
      if (shouldDeductNow) {
        for (const need of rencana.kebutuhanStok) {
          const invRef = doc(db, "inventory", need.inventoryItemId);
          const invSnap = await tx.get(invRef);
          if (!invSnap.exists()) {
            throw new Error("Barang stok terkait di nota tidak ditemukan atau sudah dihapus.");
          }
          const invData = {
            id: invSnap.id,
            ...(invSnap.data() as Omit<InventoryItemRecord, "id">),
          };
          if (invData.ownerId !== uid) {
            throw new Error("Anda tidak memiliki akses ke item stok tersebut.");
          }
          if (invData.businessId && invData.businessId !== cleanBusinessId) {
            throw new Error(
              `Item stok "${invData.name}" terdaftar di profil usaha lain sehingga tidak dapat dipotong untuk usaha ini.`
            );
          }
          if ((Number(invData.stock) || 0) < need.qty) {
            throw new Error(
              `Stok "${invData.name}" tidak mencukupi (tersedia ${invData.stock} ${invData.unit}, dibutuhkan ${need.qty} ${invData.unit}).`
            );
          }
          stokSnapshots.push({ ref: invRef, qtyNeeded: need.qty, data: invData });
        }
      }

      const shouldCreateKasNow = rencana.perluBuatKas && !prevLinkedTx;
      const shouldCreateDebtNow = rencana.perluBuatPiutang && !prevLinkedDebt;

      const txRef = shouldCreateKasNow ? doc(collection(db, "transactions")) : null;
      const debtRef = shouldCreateDebtNow ? doc(collection(db, "debts")) : null;

      const nextLinkedTx = txRef ? txRef.id : prevLinkedTx;
      const nextLinkedDebt = debtRef ? debtRef.id : prevLinkedDebt;
      const nextStockDeducted = prevStockDeducted || stokSnapshots.length > 0;

      // Phase 2: SEMUA WRITE
      if (!existingInvoice) {
        const effectiveMonthKey =
          payload.monthKey >= serverMonthKey ? payload.monthKey : serverMonthKey;
        const nextCount =
          effectiveMonthKey === serverMonthKey ? serverCount + 1 : 1;

        tx.set(invoiceRef, {
          ...payload,
          monthKey: effectiveMonthKey,
          businessId: cleanBusinessId,
          ...(nextLinkedTx ? { linkedTransactionId: nextLinkedTx } : {}),
          ...(nextLinkedDebt ? { linkedDebtId: nextLinkedDebt } : {}),
          ...(nextStockDeducted ? { stockDeducted: true } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        tx.update(userRef, {
          invoiceMonthKey: effectiveMonthKey,
          invoiceCountThisMonth: nextCount,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(invoiceRef, {
          invoiceNumber: payload.invoiceNumber,
          issueDate: payload.issueDate,
          storeName: payload.storeName,
          storePhone: payload.storePhone,
          storeAddress: payload.storeAddress,
          storeLogoData: payload.storeLogoData,
          customerName: payload.customerName,
          customerPhone: payload.customerPhone,
          items: payload.items,
          discountAmount: payload.discountAmount,
          shippingFee: payload.shippingFee,
          subtotalAmount: payload.subtotalAmount,
          totalAmount: payload.totalAmount,
          paidAmount: payload.paidAmount,
          paymentMethod: payload.paymentMethod,
          paymentStatus: payload.paymentStatus,
          notes: payload.notes,
          ...(!prevLinkedTx && txRef ? { linkedTransactionId: txRef.id } : {}),
          ...(!prevLinkedDebt && debtRef ? { linkedDebtId: debtRef.id } : {}),
          ...(!prevStockDeducted && stokSnapshots.length > 0
            ? { stockDeducted: true }
            : {}),
          updatedAt: serverTimestamp(),
        });
      }

      if (txRef) {
        tx.set(txRef, {
          ownerId: uid,
          businessId: cleanBusinessId,
          sourceType: "invoice",
          sourceId: invoiceRef.id,
          type: "masuk",
          amount: rencana.nominalKasMasuk,
          category: "Penjualan Harian",
          date: payload.issueDate,
          paymentMethod: rencana.metodeKas,
          description: `Nota ${payload.invoiceNumber} — ${payload.customerName}`.slice(0, 200),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (debtRef) {
        tx.set(debtRef, {
          ownerId: uid,
          businessId: cleanBusinessId,
          invoiceId: invoiceRef.id,
          invoiceNumber: payload.invoiceNumber.slice(0, 40),
          type: "piutang",
          partyName: payload.customerName,
          partyPhone: payload.customerPhone,
          totalAmount: rencana.nominalPiutang,
          paidAmount: 0,
          remainingAmount: rencana.nominalPiutang,
          transactionDate: payload.issueDate,
          dueDate: dueDateBersih,
          status: "belum_lunas",
          note: `Sisa tagihan nota ${payload.invoiceNumber} (total Rp ${payload.totalAmount.toLocaleString("id-ID")})`.slice(0, 240),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const item of stokSnapshots) {
        const stockBefore = Math.max(0, Number(item.data.stock) || 0);
        const stockAfter = Math.max(0, stockBefore - item.qtyNeeded);
        const logRef = doc(collection(db, "stockLogs"));

        tx.update(item.ref, {
          stock: stockAfter,
          updatedAt: serverTimestamp(),
        });

        tx.set(logRef, {
          ownerId: uid,
          businessId: cleanBusinessId,
          sourceType: "invoice",
          sourceId: invoiceRef.id,
          itemId: item.data.id,
          itemName: item.data.name.slice(0, 120),
          type: "keluar",
          delta: -item.qtyNeeded,
          stockBefore,
          stockAfter,
          unit: item.data.unit.slice(0, 20),
          note: `Penjualan nota ${payload.invoiceNumber}`.slice(0, 200),
          date: payload.issueDate || tanggalHariIniISO(),
          createdAt: serverTimestamp(),
        });
      }

      return {
        invoiceId: invoiceRef.id,
        linkedTransactionId: nextLinkedTx,
        linkedDebtId: nextLinkedDebt,
        stockDeducted: nextStockDeducted,
        dibuatKasBaru: Boolean(txRef),
        dibuatPiutangBaru: Boolean(debtRef),
        stokDipotongCount: stokSnapshots.length,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `invoices/${invoiceRef.id}`);
  }
}

export interface KesiapanIntegrasiFitur {
  fitur: string;
  rute: string;
  statusFondasi: "siap_dihubungkan" | "terhubung_identitas" | "terintegrasi_penuh";
  catatan: string;
}

export const DAFTAR_KESIAPAN_INTEGRASI: KesiapanIntegrasiFitur[] = [
  {
    fitur: "Identitas & Kop Nota",
    rute: "/generator-nota",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Kop usaha, picker produk usaha aktif, kas masuk, piutang, & stok terhubung atomik.",
  },
  {
    fitur: "Kalkulator HPP -> Pusat Produk",
    rute: "/kalkulator-hpp",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Hasil perhitungan HPP dapat langsung disimpan ke daftar produk usaha aktif.",
  },
  {
    fitur: "Manajemen Stok",
    rute: "/stok",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Kartu stok terisolasi per usaha, dapat diisi dari Pusat Produk, & terpotong otomatis dari nota.",
  },
  {
    fitur: "Buku Kas Harian",
    rute: "/buku-kas",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Transaksi kas terpisah per businessId dan menerima kiriman otomatis dari nota & cicilan.",
  },
  {
    fitur: "Utang-Piutang Pelanggan",
    rute: "/utang-piutang",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Piutang DP/tempo tercatat dari nota, dan pelunasan cicilan dapat masuk otomatis ke Buku Kas.",
  },
  {
    fitur: "Katalog Digital",
    rute: "/katalog",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Setiap profil usaha memiliki etalase sendiri yang tersinkron dari Pusat Produk tanpa mengekspos HPP.",
  },
  {
    fitur: "Laporan & Skala Produksi",
    rute: "/laporan",
    statusFondasi: "terintegrasi_penuh",
    catatan: "Ringkasan keuangan, pengingat, resep produksi, dan ekspor backup mengikuti usaha aktif.",
  },
];
