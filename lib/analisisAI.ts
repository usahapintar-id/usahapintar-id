import type { CashTransactionRecord } from "@/lib/bukuKas";
import type { InvoiceRecord } from "@/lib/nota";
import type { InventoryItemRecord } from "@/lib/stok";
import type { DebtRecord } from "@/lib/utangPiutang";

export interface KategoriRingkas {
  kategori: string;
  total: number;
}

export interface ProdukAnalisisRingkas {
  nama: string;
  terjualQty: number;
  omzet: number;
  hargaModal: number;
  hargaJual: number;
  marginPersen: number;
}

export interface RingkasanDataUsahaInput {
  namaUsaha: string;
  periodeLabel: string;
  totalPemasukan: number;
  totalPengeluaran: number;
  saldoBersih: number;
  jumlahTransaksi: number;
  kategoriPemasukanTerbesar: KategoriRingkas[];
  kategoriPengeluaranTerbesar: KategoriRingkas[];
  produkUnggulan: ProdukAnalisisRingkas[];
  totalPiutangAktif: number;
  totalUtangAktif: number;
  jumlahStokMenipis: number;
  nilaiModalStok: number;
  catatanTambahan: string;
}

export interface RekomendasiAksiAI {
  judul: string;
  langkah: string;
  dampak: string;
}

export interface HasilAnalisisAI {
  ringkasanEksekutif: string;
  kesehatanKeuangan: "sehat" | "perlu_perhatian" | "kritis";
  analisisArusKas: string;
  analisisProdukTeruntung: string;
  analisisBiayaUsaha: string;
  rekomendasiAksi: RekomendasiAksiAI[];
  pertanyaanLanjutanSaran: string[];
}

export function kumpulkanRingkasanDataUsaha(params: {
  namaUsaha: string;
  transactions: CashTransactionRecord[];
  invoices: InvoiceRecord[];
  inventory: InventoryItemRecord[];
  debts: DebtRecord[];
  catatanTambahan?: string;
}): RingkasanDataUsahaInput {
  const {
    namaUsaha,
    transactions,
    invoices,
    inventory,
    debts,
    catatanTambahan = "",
  } = params;

  let totalPemasukan = 0;
  let totalPengeluaran = 0;
  const mapMasuk = new Map<string, number>();
  const mapKeluar = new Map<string, number>();

  for (const tx of transactions) {
    const nominal = Math.max(0, Number(tx.amount) || 0);
    const kat = tx.category?.trim() || "Lainnya";
    if (tx.type === "masuk") {
      totalPemasukan += nominal;
      mapMasuk.set(kat, (mapMasuk.get(kat) ?? 0) + nominal);
    } else {
      totalPengeluaran += nominal;
      mapKeluar.set(kat, (mapKeluar.get(kat) ?? 0) + nominal);
    }
  }

  // Agregasi penjualan per produk dari nota aktif + harga modal/jual dari stok
  const mapProduk = new Map<
    string,
    {
      nama: string;
      terjualQty: number;
      omzet: number;
      hargaModal: number;
      hargaJual: number;
    }
  >();

  for (const item of inventory) {
    const key = item.name.trim().toLowerCase();
    if (!key) continue;
    mapProduk.set(key, {
      nama: item.name.trim(),
      terjualQty: 0,
      omzet: 0,
      hargaModal: Math.max(0, Number(item.costPrice) || 0),
      hargaJual: Math.max(0, Number(item.sellPrice) || 0),
    });
  }

  for (const inv of invoices) {
    if (inv.recordStatus === "batal") continue;
    for (const line of inv.items || []) {
      const nama = line.nama?.trim();
      if (!nama) continue;
      const key = nama.toLowerCase();
      const qty = Math.max(0, Number(line.qty) || 0);
      const harga = Math.max(0, Number(line.harga) || 0);
      const prev = mapProduk.get(key) ?? {
        nama,
        terjualQty: 0,
        omzet: 0,
        hargaModal: 0,
        hargaJual: harga,
      };
      prev.terjualQty += qty;
      prev.omzet += qty * harga;
      if (prev.hargaJual === 0 && harga > 0) prev.hargaJual = harga;
      mapProduk.set(key, prev);
    }
  }

  const produkUnggulan: ProdukAnalisisRingkas[] = Array.from(
    mapProduk.values()
  )
    .map((p) => {
      const margin =
        p.hargaJual > 0 && p.hargaModal > 0
          ? Math.round(((p.hargaJual - p.hargaModal) / p.hargaJual) * 1000) / 10
          : 0;
      return {
        ...p,
        marginPersen: margin,
      };
    })
    .sort((a, b) => {
      if (b.omzet !== a.omzet) return b.omzet - a.omzet;
      return b.marginPersen - a.marginPersen;
    })
    .slice(0, 10);

  let totalPiutangAktif = 0;
  let totalUtangAktif = 0;
  for (const d of debts) {
    if (d.status === "lunas") continue;
    const sisa = Math.max(0, Number(d.remainingAmount) || 0);
    if (d.type === "piutang") totalPiutangAktif += sisa;
    else totalUtangAktif += sisa;
  }

  let jumlahStokMenipis = 0;
  let nilaiModalStok = 0;
  for (const it of inventory) {
    const qty = Math.max(0, Number(it.stock) || 0);
    const modal = Math.max(0, Number(it.costPrice) || 0);
    nilaiModalStok += qty * modal;
    if (qty <= (Number(it.minStock) || 0)) {
      jumlahStokMenipis += 1;
    }
  }

  const sortKategori = (m: Map<string, number>): KategoriRingkas[] =>
    Array.from(m.entries())
      .map(([kategori, total]) => ({ kategori, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

  return {
    namaUsaha: namaUsaha.trim() || "Usaha UMKM",
    periodeLabel: "Semua Data Tercatat",
    totalPemasukan,
    totalPengeluaran,
    saldoBersih: totalPemasukan - totalPengeluaran,
    jumlahTransaksi: transactions.length,
    kategoriPemasukanTerbesar: sortKategori(mapMasuk),
    kategoriPengeluaranTerbesar: sortKategori(mapKeluar),
    produkUnggulan,
    totalPiutangAktif,
    totalUtangAktif,
    jumlahStokMenipis,
    nilaiModalStok,
    catatanTambahan: catatanTambahan.trim().slice(0, 500),
  };
}
