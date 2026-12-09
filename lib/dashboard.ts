import type { CashTransactionRecord } from "@/lib/bukuKas";
import type { InventoryItemRecord } from "@/lib/stok";
import type { DebtRecord } from "@/lib/utangPiutang";
import type { PaketTier } from "@/lib/paket";
import { tanggalHariIniISO } from "@/lib/paket";
import { KURIKULUM_AWAL_CUANKIT } from "@/lib/academyCurriculum";

export type PeriodeRingkasanDashboard = "hari_ini" | "bulan_ini";

export interface RingkasanUsahaDashboard {
  periode: PeriodeRingkasanDashboard;
  labelPeriode: string;
  totalPemasukan: number;
  totalPengeluaran: number;
  selisihKas: number;
  jumlahTransaksi: number;
  labelSelisih: string;
  penjelasanSelisih: string;
}

export function tentukanSapaanWaktu(jam = new Date().getHours()): string {
  if (jam >= 4 && jam <= 10) return "Selamat pagi";
  if (jam >= 11 && jam <= 14) return "Selamat siang";
  if (jam >= 15 && jam <= 17) return "Selamat sore";
  return "Selamat malam";
}

export function hitungRingkasanUsahaDashboard(
  transactions: CashTransactionRecord[],
  periode: PeriodeRingkasanDashboard,
  tanggalAcuan = tanggalHariIniISO()
): RingkasanUsahaDashboard {
  const safeTanggal = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(tanggalAcuan)
    ? tanggalAcuan
    : tanggalHariIniISO();
  const bulanAcuan = safeTanggal.slice(0, 7);

  const terfilter =
    periode === "hari_ini"
      ? transactions.filter((tx) => tx.date === safeTanggal)
      : transactions.filter((tx) => tx.date.slice(0, 7) === bulanAcuan);

  let totalPemasukan = 0;
  let totalPengeluaran = 0;

  for (const tx of terfilter) {
    const nominal = Math.max(0, Number(tx.amount) || 0);
    if (tx.type === "masuk") {
      totalPemasukan += nominal;
    } else {
      totalPengeluaran += nominal;
    }
  }

  const selisihKas = totalPemasukan - totalPengeluaran;
  const jumlahTransaksi = terfilter.length;

  const labelSelisih =
    jumlahTransaksi === 0
      ? "Selisih Arus Kas"
      : selisihKas > 0
      ? "Surplus Arus Kas"
      : selisihKas < 0
      ? "Defisit Arus Kas"
      : "Arus Kas Imbang";

  const penjelasanSelisih =
    "Selisih uang masuk dan keluar di Buku Kas. Bukan laba bersih penuh jika modal pokok (HPP) dan biaya tetap belum dicatat seluruhnya.";

  return {
    periode,
    labelPeriode: periode === "hari_ini" ? "Hari Ini" : "Bulan Ini",
    totalPemasukan,
    totalPengeluaran,
    selisihKas,
    jumlahTransaksi,
    labelSelisih,
    penjelasanSelisih,
  };
}

export type JenisInfoUsaha = "stok" | "piutang" | "utang" | "produk";

export interface InfoUsahaItem {
  id: string;
  jenis: JenisInfoUsaha;
  tingkat: "penting" | "perhatian" | "info";
  judul: string;
  detail: string;
  href: string;
  ctaLabel: string;
}

export function susunInformasiUsahaDashboard(params: {
  productsCount: number;
  activeProductsCount: number;
  inventory: InventoryItemRecord[];
  debts: DebtRecord[];
  isProActive: boolean;
  hariIni?: string;
}): InfoUsahaItem[] {
  const {
    productsCount,
    activeProductsCount,
    inventory,
    debts,
    isProActive,
    hariIni = tanggalHariIniISO(),
  } = params;

  const items: InfoUsahaItem[] = [];

  if (isProActive) {
    const stokHabis = inventory.filter((it) => (Number(it.stock) || 0) <= 0);
    const stokMenipis = inventory.filter((it) => {
      const s = Number(it.stock) || 0;
      const min = Number(it.minStock) || 0;
      return s > 0 && s <= min;
    });

    if (stokHabis.length > 0) {
      const contoh = stokHabis
        .slice(0, 2)
        .map((s) => s.name)
        .join(", ");
      items.push({
        id: "stok-habis",
        jenis: "stok",
        tingkat: "penting",
        judul: `${stokHabis.length} barang stoknya habis`,
        detail: `${contoh}${stokHabis.length > 2 ? ", dan lainnya" : ""} perlu segera diisi ulang.`,
        href: "/stok",
        ctaLabel: "Cek Stok",
      });
    }

    if (stokMenipis.length > 0) {
      const contoh = stokMenipis
        .slice(0, 2)
        .map((s) => `${s.name} (${s.stock} ${s.unit})`)
        .join(", ");
      items.push({
        id: "stok-menipis",
        jenis: "stok",
        tingkat: "perhatian",
        judul: `${stokMenipis.length} barang stok menipis`,
        detail: contoh,
        href: "/stok",
        ctaLabel: "Lihat Stok",
      });
    }

    const piutangAktif = debts.filter(
      (d) => d.type === "piutang" && d.status !== "lunas" && d.remainingAmount > 0
    );
    if (piutangAktif.length > 0) {
      const totalPiutang = piutangAktif.reduce(
        (sum, d) => sum + Math.max(0, Number(d.remainingAmount) || 0),
        0
      );
      const jatuhTempo = piutangAktif.filter(
        (d) => Boolean(d.dueDate) && d.dueDate < hariIni
      ).length;

      items.push({
        id: "piutang-belum-lunas",
        jenis: "piutang",
        tingkat: jatuhTempo > 0 ? "penting" : "perhatian",
        judul: `${piutangAktif.length} piutang pelanggan belum lunas`,
        detail:
          jatuhTempo > 0
            ? `Total Rp ${totalPiutang.toLocaleString("id-ID")} · ${jatuhTempo} lewat jatuh tempo.`
            : `Total tagihan Rp ${totalPiutang.toLocaleString("id-ID")} siap ditindaklanjuti.`,
        href: "/utang-piutang",
        ctaLabel: "Lihat Tagihan",
      });
    }

    const utangAktif = debts.filter(
      (d) => d.type === "utang" && d.status !== "lunas" && d.remainingAmount > 0
    );
    if (utangAktif.length > 0) {
      const totalUtang = utangAktif.reduce(
        (sum, d) => sum + Math.max(0, Number(d.remainingAmount) || 0),
        0
      );
      items.push({
        id: "utang-belum-lunas",
        jenis: "utang",
        tingkat: "info",
        judul: `${utangAktif.length} utang usaha belum lunas`,
        detail: `Sisa kewajiban Rp ${totalUtang.toLocaleString("id-ID")}.`,
        href: "/utang-piutang",
        ctaLabel: "Kelola Utang",
      });
    }
  }

  if (productsCount > 0) {
    items.push({
      id: "ringkasan-produk",
      jenis: "produk",
      tingkat: "info",
      judul: `${activeProductsCount} produk aktif terdaftar`,
      detail:
        activeProductsCount < productsCount
          ? `Dari total ${productsCount} produk usaha, siap dipakai di Nota, Stok, dan Katalog.`
          : "Siap dipilih otomatis saat membuat nota, stok, dan katalog.",
      href: "/produk",
      ctaLabel: "Lihat Produk",
    });
  }

  return items;
}

export interface RekomendasiAcademyDashboard {
  lessonId: string;
  trackTitle: string;
  title: string;
  summary: string;
  durationMinutes: number;
  tier: "gratis" | "pro";
  href: string;
  alasan: string;
}

export function pilihRekomendasiAcademyDashboard(params: {
  effectivePlan: PaketTier;
  passedLessonIds?: string[];
  completedLessonIds?: string[];
  hasBusiness: boolean;
  hasProducts: boolean;
  hasTransactions: boolean;
}): RekomendasiAcademyDashboard {
  const {
    effectivePlan,
    passedLessonIds = [],
    completedLessonIds = [],
    hasBusiness,
    hasProducts,
    hasTransactions,
  } = params;

  const isPro = effectivePlan === "premium";
  const doneSet = new Set([...passedLessonIds, ...completedLessonIds]);
  const lessons = KURIKULUM_AWAL_CUANKIT.lessons.filter((l) => l.isPublished);
  const trackMap = new Map(
    KURIKULUM_AWAL_CUANKIT.tracks.map((t) => [t.id, t.title])
  );

  // Pelaku usaha yang sudah punya bisnis & aktivitas operasional lebih relevan ke jalur Kembangkan Usaha,
  // sedangkan pemula/usaha baru lebih relevan ke jalur Mulai Usaha.
  const utamakanKembangkan = hasBusiness && (hasTransactions || hasProducts);
  const trackPrioritas = utamakanKembangkan
    ? ["kembangkan-usaha", "mulai-usaha"]
    : ["mulai-usaha", "kembangkan-usaha"];

  const kandidatTerurut = [...lessons].sort((a, b) => {
    const idxA = trackPrioritas.indexOf(a.trackId);
    const idxB = trackPrioritas.indexOf(b.trackId);
    if (idxA !== idxB) return idxA - idxB;
    return a.order - b.order;
  });

  // Pengguna Gratis hanya direkomendasikan materi Gratis agar bisa langsung dibaca tanpa mentok paywall
  const kandidatBisaDiakses = kandidatTerurut.filter(
    (l) => isPro || l.tier === "gratis"
  );

  const dipilih =
    kandidatBisaDiakses.find((l) => !doneSet.has(l.id)) ??
    kandidatBisaDiakses[0] ??
    lessons[0];

  const alasan = utamakanKembangkan
    ? "Cocok untuk merapikan kas, harga jual, dan stok usaha yang sudah berjalan."
    : hasBusiness
    ? "Panduan praktis membangun fondasi usaha dan menentukan harga jual yang sehat."
    : "Langkah awal memahami perhitungan usaha sebelum mulai berjualan.";

  return {
    lessonId: dipilih.id,
    trackTitle: trackMap.get(dipilih.trackId) || "CuanKit Academy",
    title: dipilih.title,
    summary: dipilih.summary,
    durationMinutes: dipilih.durationMinutes,
    tier: dipilih.tier,
    href: `/academy/belajar/${dipilih.id}`,
    alasan,
  };
}

export type NavigasiIconKey =
  | "home"
  | "building"
  | "user"
  | "receipt"
  | "store"
  | "handCoins"
  | "wallet"
  | "calculator"
  | "scale"
  | "target"
  | "lineChart"
  | "package"
  | "boxes"
  | "sliders"
  | "barChart"
  | "briefcase"
  | "graduationCap"
  | "compass"
  | "bookOpen"
  | "fileSpreadsheet"
  | "layoutGrid";

export interface NavigasiItem {
  href: string;
  label: string;
  icon: NavigasiIconKey;
  tier?: "gratis" | "pro";
}

export interface KelompokNavigasi {
  id:
    | "ringkasan"
    | "penjualan"
    | "keuangan"
    | "produk_stok"
    | "laporan"
    | "belajar";
  judul: string;
  items: NavigasiItem[];
}

export const KELOMPOK_NAVIGASI_CUANKIT: KelompokNavigasi[] = [
  {
    id: "ringkasan",
    judul: "Ringkasan",
    items: [
      { href: "/", label: "Beranda", icon: "home" },
      { href: "/profil-usaha", label: "Profil Usaha", icon: "building" },
      { href: "/paket", label: "Profil & Paket", icon: "user" },
    ],
  },
  {
    id: "penjualan",
    judul: "Penjualan",
    items: [
      { href: "/generator-nota", label: "Buat Nota", icon: "receipt" },
      { href: "/katalog", label: "Katalog Digital", icon: "store", tier: "pro" },
      { href: "/utang-piutang", label: "Utang & Piutang", icon: "handCoins", tier: "pro" },
    ],
  },
  {
    id: "keuangan",
    judul: "Keuangan",
    items: [
      { href: "/buku-kas", label: "Buku Kas", icon: "wallet", tier: "pro" },
      { href: "/kalkulator-hpp#kalkulator", label: "Hitung HPP", icon: "calculator" },
      { href: "/kalkulator-bep", label: "Titik Impas (BEP)", icon: "scale" },
      { href: "/target-cuan", label: "Target Cuan", icon: "target" },
      { href: "/simulasi", label: "Simulasi Usaha", icon: "lineChart" },
    ],
  },
  {
    id: "produk_stok",
    judul: "Produk dan Stok",
    items: [
      { href: "/produk", label: "Data Produk", icon: "package" },
      { href: "/stok", label: "Stok Barang", icon: "boxes", tier: "pro" },
      { href: "/skala-produksi", label: "Kalkulator Produksi", icon: "sliders" },
    ],
  },
  {
    id: "laporan",
    judul: "Laporan",
    items: [
      { href: "/laporan", label: "Laporan Usaha", icon: "barChart", tier: "pro" },
      { href: "/usaha-saya", label: "Catatan Usaha Saya", icon: "briefcase" },
    ],
  },
  {
    id: "belajar",
    judul: "Belajar",
    items: [
      { href: "/academy", label: "CuanKit Academy", icon: "graduationCap" },
      { href: "/analisis-usaha", label: "Analisis Usaha", icon: "compass" },
      { href: "/artikel", label: "Edukasi UMKM", icon: "bookOpen" },
      { href: "/produk-digital", label: "Template & Produk Digital", icon: "fileSpreadsheet" },
      { href: "/alat", label: "Semua Tools", icon: "layoutGrid" },
    ],
  },
];
