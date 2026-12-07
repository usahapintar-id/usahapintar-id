// Arsitektur paket langganan & kesiapan integrasi payment gateway Indonesia (CuanKit 2.0).
// Pembagian fitur resmi CuanKit:
// - FITUR GRATIS: Kalkulator HPP (dan kalkulator terkait), Analisis Usaha, Artikel & Panduan,
//   serta Generator Nota (buat nota, hitung total, cetak, unduh PDF/PNG, kirim WA).
// - FITUR PRO: Buku Kas lengkap, Riwayat transaksi & penyimpanan riwayat nota,
//   Manajemen Stok, Katalog Digital, serta Laporan Keuangan dan fitur lanjutan.

export type PaketTier = "gratis" | "premium";
export type StatusLangganan = "none" | "active" | "expired";

export function sanitasiImageDataUrl(
  dataUrl?: string | null,
  maxLen = 120000
): string {
  if (typeof dataUrl !== "string") return "";
  const trimmed = dataUrl.trim();
  if (!trimmed) return "";
  if (trimmed.length > maxLen) return "";
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return "";
  }
  return trimmed;
}

export interface TimestampLike {
  toMillis?: () => number;
  seconds?: number;
}

export interface SubscriptionProfileLike {
  plan?: PaketTier | null;
  subscriptionStatus?: StatusLangganan | null;
  subscriptionStartAt?: Date | TimestampLike | string | number | null;
  subscriptionEndAt?: Date | TimestampLike | string | number | null;
}

export interface EvaluasiLangganan {
  effectivePlan: PaketTier;
  rawPlan: PaketTier;
  subscriptionStatus: StatusLangganan;
  isProActive: boolean;
  isExpired: boolean;
  startAtMs: number | null;
  endAtMs: number | null;
  sisaHari: number | null;
}

export function konversiWaktuMs(
  nilai?: Date | TimestampLike | string | number | null
): number | null {
  if (nilai === null || nilai === undefined) return null;
  if (typeof nilai === "number") {
    return Number.isFinite(nilai) ? nilai : null;
  }
  if (nilai instanceof Date) {
    const ms = nilai.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof nilai === "string") {
    const ms = Date.parse(nilai);
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof nilai === "object") {
    if (typeof nilai.toMillis === "function") {
      const ms = nilai.toMillis();
      return Number.isFinite(ms) ? ms : null;
    }
    if (typeof nilai.seconds === "number" && Number.isFinite(nilai.seconds)) {
      return nilai.seconds * 1000;
    }
  }
  return null;
}

export function evaluasiStatusLangganan(
  profile?: SubscriptionProfileLike | null,
  nowMs = Date.now()
): EvaluasiLangganan {
  const rawPlan: PaketTier =
    profile?.plan === "premium" ? "premium" : "gratis";
  const startAtMs = konversiWaktuMs(profile?.subscriptionStartAt);
  const endAtMs = konversiWaktuMs(profile?.subscriptionEndAt);
  const statusTersimpan: StatusLangganan =
    profile?.subscriptionStatus === "active" ||
    profile?.subscriptionStatus === "expired" ||
    profile?.subscriptionStatus === "none"
      ? profile.subscriptionStatus
      : "none";

  if (rawPlan !== "premium") {
    return {
      effectivePlan: "gratis",
      rawPlan,
      subscriptionStatus: statusTersimpan === "expired" ? "expired" : "none",
      isProActive: false,
      isExpired: statusTersimpan === "expired",
      startAtMs,
      endAtMs,
      sisaHari: null,
    };
  }

  if (statusTersimpan !== "active") {
    return {
      effectivePlan: "gratis",
      rawPlan,
      subscriptionStatus: statusTersimpan,
      isProActive: false,
      isExpired: statusTersimpan === "expired",
      startAtMs,
      endAtMs,
      sisaHari: 0,
    };
  }

  if (endAtMs === null) {
    return {
      effectivePlan: "gratis",
      rawPlan,
      subscriptionStatus: "none",
      isProActive: false,
      isExpired: false,
      startAtMs,
      endAtMs: null,
      sisaHari: 0,
    };
  }

  if (endAtMs <= nowMs) {
    return {
      effectivePlan: "gratis",
      rawPlan,
      subscriptionStatus: "expired",
      isProActive: false,
      isExpired: true,
      startAtMs,
      endAtMs,
      sisaHari: 0,
    };
  }

  const sisaHari = Math.max(
    1,
    Math.ceil((endAtMs - nowMs) / (24 * 60 * 60 * 1000))
  );

  return {
    effectivePlan: "premium",
    rawPlan,
    subscriptionStatus: "active",
    isProActive: true,
    isExpired: false,
    startAtMs,
    endAtMs,
    sisaHari,
  };
}

export function formatTanggalLanggananID(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(ms));
}

export const BATAS_NOTA_GRATIS_BULANAN = 0;
export const HARGA_PREMIUM_BULANAN = 19900;
export const HARGA_PREMIUM_TAHUNAN = 199000;
export const HEMAT_TAHUNAN = HARGA_PREMIUM_BULANAN * 12 - HARGA_PREMIUM_TAHUNAN;

export type FiturCuanKit =
  | "kalkulator_hpp"
  | "kalkulator_bep"
  | "simulasi_usaha"
  | "skala_produksi_dasar"
  | "artikel_panduan"
  | "generator_nota_buat"
  | "generator_nota_dasar"
  | "generator_nota_tanpa_batas"
  | "utang_piutang_dasar"
  | "buku_kas_dasar"
  | "buku_kas_laporan_lanjutan"
  | "manajemen_stok_lengkap"
  | "katalog_digital_ekstra"
  | "ekspor_laporan_lanjutan"
  | "backup_data";

export interface RingkasanFiturPaket {
  id: FiturCuanKit;
  nama: string;
  deskripsi: string;
  gratis: string;
  premium: string;
  tersediaGratis: boolean;
}

export const DAFTAR_FITUR_PAKET: RingkasanFiturPaket[] = [
  {
    id: "kalkulator_hpp",
    nama: "Kalkulator HPP, Produksi, BEP & Target Cuan",
    deskripsi: "Hitung modal produksi, harga jual, titik impas, dan target keuntungan usaha.",
    gratis: "Gratis tanpa batas",
    premium: "Gratis tanpa batas",
    tersediaGratis: true,
  },
  {
    id: "simulasi_usaha",
    nama: "Analisis Usaha & Simulasi",
    deskripsi: "Evaluasi kelayakan usaha sesuai modal, waktu, dan skenario penjualan.",
    gratis: "Gratis tanpa batas",
    premium: "Gratis tanpa batas",
    tersediaGratis: true,
  },
  {
    id: "artikel_panduan",
    nama: "Artikel & Panduan UMKM",
    deskripsi: "Baca seluruh panduan bisnis, strategi harga, dan manajemen UMKM.",
    gratis: "Gratis semua artikel",
    premium: "Gratis semua artikel",
    tersediaGratis: true,
  },
  {
    id: "generator_nota_buat",
    nama: "Generator Nota (Buat, Hitung Total, Cetak & Unduh PDF)",
    deskripsi: "Buat nota penjualan, hitung otomatis, cetak langsung, unduh PDF/PNG, dan bagikan via WhatsApp.",
    gratis: "Gratis tanpa batas",
    premium: "Gratis tanpa batas",
    tersediaGratis: true,
  },
  {
    id: "buku_kas_dasar",
    nama: "Buku Kas Lengkap",
    deskripsi: "Catat pemasukan, pengeluaran, metode bayar, kategori kas, dan saldo usaha real-time.",
    gratis: "Khusus CuanKit Pro",
    premium: "Aktif penuh + sinkron cloud",
    tersediaGratis: false,
  },
  {
    id: "generator_nota_tanpa_batas",
    nama: "Riwayat Transaksi & Penyimpanan Riwayat Nota",
    deskripsi: "Simpan riwayat nota ke cloud, pantau status lunas/DP, kelola utang-piutang & riwayat cicilan.",
    gratis: "Khusus CuanKit Pro",
    premium: "Riwayat penuh tanpa batas",
    tersediaGratis: false,
  },
  {
    id: "manajemen_stok_lengkap",
    nama: "Manajemen Stok Barang",
    deskripsi: "Kelola daftar barang, harga modal & jual, stok masuk/keluar, dan peringatan stok menipis.",
    gratis: "Khusus CuanKit Pro",
    premium: "Barang & mutasi tak terbatas",
    tersediaGratis: false,
  },
  {
    id: "katalog_digital_ekstra",
    nama: "Katalog Digital & QR Code",
    deskripsi: "Buat halaman etalase toko online, QR Code, dan tombol pesan langsung ke WhatsApp.",
    gratis: "Khusus CuanKit Pro",
    premium: "Etalase & produk tanpa batas",
    tersediaGratis: false,
  },
  {
    id: "ekspor_laporan_lanjutan",
    nama: "Laporan Keuangan, Ekspor CSV & Backup Data (.JSON)",
    deskripsi: "Grafik arus kas, evaluasi kesehatan usaha, ekspor CSV pembukuan, dan backup data lengkap.",
    gratis: "Khusus CuanKit Pro",
    premium: "Laporan lengkap, CSV & backup",
    tersediaGratis: false,
  },
];

export const MANFAAT_PRO_RINGKAS: string[] = [
  "Buku Kas lengkap untuk pemasukan, pengeluaran, dan saldo usaha",
  "Riwayat transaksi lengkap dan penyimpanan riwayat nota di cloud",
  "Manajemen Stok barang masuk/keluar dan peringatan stok menipis",
  "Katalog Digital toko online lengkap dengan QR Code & order WhatsApp",
  "Laporan Keuangan lanjutan, ekspor CSV, dan backup data usaha (.JSON)",
];

export function cekAksesFitur(
  planOrProfile: PaketTier | SubscriptionProfileLike | null | undefined,
  fitur: FiturCuanKit,
  nowMs = Date.now()
): boolean {
  const effectivePlan =
    typeof planOrProfile === "string"
      ? planOrProfile
      : evaluasiStatusLangganan(planOrProfile, nowMs).effectivePlan;

  if (effectivePlan === "premium") return true;
  return (
    fitur === "kalkulator_hpp" ||
    fitur === "kalkulator_bep" ||
    fitur === "simulasi_usaha" ||
    fitur === "skala_produksi_dasar" ||
    fitur === "artikel_panduan" ||
    fitur === "generator_nota_buat"
  );
}

export interface StatusKuotaNota {
  plan: PaketTier;
  terpakai: number;
  batas: number | null; // null = unlimited (Pro), 0 = cloud save locked (Gratis)
  sisa: number | null;
  bolehBuat: boolean;
}

export function hitungStatusKuotaNota(
  planOrProfile: PaketTier | SubscriptionProfileLike | null | undefined,
  terpakaiBulanIni: number,
  nowMs = Date.now()
): StatusKuotaNota {
  const effectivePlan =
    typeof planOrProfile === "string"
      ? planOrProfile
      : evaluasiStatusLangganan(planOrProfile, nowMs).effectivePlan;
  const aman = Math.max(0, Math.floor(terpakaiBulanIni));
  if (effectivePlan === "premium") {
    return {
      plan: effectivePlan,
      terpakai: aman,
      batas: null,
      sisa: null,
      bolehBuat: true,
    };
  }
  return {
    plan: effectivePlan,
    terpakai: aman,
    batas: 0,
    sisa: 0,
    bolehBuat: false,
  };
}

export function kunciBulanSekarang(tanggal = new Date()): string {
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function tanggalHariIniISO(tanggal = new Date()): string {
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, "0");
  const d = String(tanggal.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ---- Kontrak Integrasi Payment Gateway Indonesia (Midtrans / Xendit / Duitku) ----

export type PaymentGatewayProvider = "midtrans" | "xendit" | "duitku";
export type MetodeBayarLangganan = "qris" | "virtual_account" | "ewallet";
export type SiklusLangganan = "bulanan" | "tahunan";

export interface CheckoutIntentPayload {
  itemTipe: "pro" | "produk";
  itemId: string;
  siklus?: SiklusLangganan;
  metode: MetodeBayarLangganan;
  email?: string;
}

export interface CheckoutIntentResponse {
  tersedia: boolean;
  provider: PaymentGatewayProvider | null;
  itemNama: string;
  nominal: number;
  metode: MetodeBayarLangganan;
  pesan: string;
  redirectUrl?: string;
}

export const METODE_PEMBAYARAN_INDONESIA: {
  id: MetodeBayarLangganan;
  label: string;
  contoh: string;
}[] = [
  { id: "qris", label: "QRIS", contoh: "GoPay, OVO, DANA, ShopeePay, BCA Mobile" },
  { id: "virtual_account", label: "Virtual Account", contoh: "BCA, BRI, Mandiri, BNI, BSI" },
  { id: "ewallet", label: "Dompet Digital", contoh: "DANA, OVO, LinkAja, ShopeePay" },
];
