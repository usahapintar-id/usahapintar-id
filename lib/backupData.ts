import type { CashTransactionRecord } from "@/lib/bukuKas";
import type { CatalogProductRecord, CatalogStoreRecord } from "@/lib/katalog";
import type { InvoiceRecord } from "@/lib/nota";
import { tanggalHariIniISO } from "@/lib/paket";
import type { ProductionRecipeRecord } from "@/lib/skalaProduksi";
import type { InventoryItemRecord, StockLogRecord } from "@/lib/stok";
import { bacaJSON } from "@/lib/storage";
import type { DebtPaymentRecord, DebtRecord } from "@/lib/utangPiutang";
import { bacaUsahaSaya } from "@/lib/usahaSaya";

export interface BackupDataPayload {
  versi: "cuankit-2.0";
  dibuatPada: string;
  sumberData: "cloud" | "lokal";
  pemilik: {
    namaUsaha: string;
    email: string;
    usahaAktif?: {
      id: string;
      name: string;
      category: string;
    } | null;
  };
  ringkasan: {
    transaksiKas: number;
    nota: number;
    barangStok: number;
    mutasiStok: number;
    utangPiutang: number;
    cicilanUtang: number;
    resepProduksi: number;
    katalogProduk: number;
    catatanUsahaSaya: number;
  };
  data: {
    transaksiKas: CashTransactionRecord[];
    nota: InvoiceRecord[];
    barangStok: InventoryItemRecord[];
    mutasiStok: StockLogRecord[];
    utangPiutang: DebtRecord[];
    cicilanUtang: DebtPaymentRecord[];
    resepProduksi: ProductionRecipeRecord[];
    katalogToko: CatalogStoreRecord | null;
    katalogProduk: CatalogProductRecord[];
    usahaSaya: ReturnType<typeof bacaUsahaSaya>;
    drafHpp: unknown;
  };
}

export function buatSnapshotBackupUsaha(params: {
  sumberData: "cloud" | "lokal";
  namaUsaha: string;
  email: string;
  usahaAktif?: {
    id: string;
    name: string;
    category: string;
  } | null;
  transaksiKas: CashTransactionRecord[];
  nota: InvoiceRecord[];
  barangStok: InventoryItemRecord[];
  mutasiStok: StockLogRecord[];
  utangPiutang: DebtRecord[];
  cicilanUtang: DebtPaymentRecord[];
  resepProduksi: ProductionRecipeRecord[];
  katalogToko: CatalogStoreRecord | null;
  katalogProduk: CatalogProductRecord[];
}): BackupDataPayload {
  const usahaSaya = bacaUsahaSaya();
  const drafHpp = bacaJSON<unknown>("cuankit_hpp_data", null);

  return {
    versi: "cuankit-2.0",
    dibuatPada: new Date().toISOString(),
    sumberData: params.sumberData,
    pemilik: {
      namaUsaha: params.namaUsaha || "Usaha UMKM",
      email: params.email || "",
      ...(params.usahaAktif !== undefined ? { usahaAktif: params.usahaAktif } : {}),
    },
    ringkasan: {
      transaksiKas: params.transaksiKas.length,
      nota: params.nota.length,
      barangStok: params.barangStok.length,
      mutasiStok: params.mutasiStok.length,
      utangPiutang: params.utangPiutang.length,
      cicilanUtang: params.cicilanUtang.length,
      resepProduksi: params.resepProduksi.length,
      katalogProduk: params.katalogProduk.length,
      catatanUsahaSaya: usahaSaya.length,
    },
    data: {
      transaksiKas: params.transaksiKas,
      nota: params.nota,
      barangStok: params.barangStok,
      mutasiStok: params.mutasiStok,
      utangPiutang: params.utangPiutang,
      cicilanUtang: params.cicilanUtang,
      resepProduksi: params.resepProduksi,
      katalogToko: params.katalogToko,
      katalogProduk: params.katalogProduk,
      usahaSaya,
      drafHpp,
    },
  };
}

export function unduhFileBackupJSON(payload: BackupDataPayload): string {
  const namaFile = `CuanKit-Backup-${tanggalHariIniISO()}.json`;
  const konten = JSON.stringify(payload, null, 2);
  const blob = new Blob([konten], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = namaFile;
  link.click();
  URL.revokeObjectURL(url);
  return namaFile;
}
