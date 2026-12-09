import type { CashTransactionRecord } from "@/lib/bukuKas";
import type { BusinessProductRecord } from "@/lib/produkUsaha";
import type { InventoryItemRecord } from "@/lib/stok";
import type { DebtRecord } from "@/lib/utangPiutang";
import type { PaketTier } from "@/lib/paket";
import { tanggalHariIniISO } from "@/lib/paket";
import { KURIKULUM_AWAL_CUANKIT } from "@/lib/academyCurriculum";

export type PeriodeRingkasanDashboard = "hari_ini" | "7_hari" | "bulan_ini";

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

export function geserTanggalISO(tanggalISO: string, selisihHari: number): string {
  const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(tanggalISO);
  if (!match) return tanggalHariIniISO();
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const utcMs = Date.UTC(y, m - 1, d) + selisihHari * 86_400_000;
  return new Date(utcMs).toISOString().slice(0, 10);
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
  const awal7Hari = geserTanggalISO(safeTanggal, -6);

  const terfilter =
    periode === "hari_ini"
      ? transactions.filter((tx) => tx.date === safeTanggal)
      : periode === "7_hari"
      ? transactions.filter(
          (tx) => tx.date >= awal7Hari && tx.date <= safeTanggal
        )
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

  const labelPeriode =
    periode === "hari_ini"
      ? "Hari Ini"
      : periode === "7_hari"
      ? "7 Hari Terakhir"
      : "Bulan Ini";

  return {
    periode,
    labelPeriode,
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
  products?: BusinessProductRecord[];
  inventory: InventoryItemRecord[];
  debts: DebtRecord[];
  isProActive: boolean;
  hariIni?: string;
}): InfoUsahaItem[] {
  const {
    productsCount,
    products = [],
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

  // Produk belum lengkap (harga jual 0 atau HPP 0) — hanya muncul jika memang ada yang perlu dilengkapi
  if (productsCount > 0 && products.length > 0) {
    const produkBelumLengkap = products.filter(
      (p) => (Number(p.sellPrice) || 0) <= 0 || (Number(p.hpp) || 0) <= 0
    );
    if (produkBelumLengkap.length > 0) {
      const contoh = produkBelumLengkap
        .slice(0, 2)
        .map((p) => p.name)
        .join(", ");
      items.push({
        id: "produk-belum-lengkap",
        jenis: "produk",
        tingkat: "perhatian",
        judul: `${produkBelumLengkap.length} produk belum lengkap datanya`,
        detail: `${contoh}${produkBelumLengkap.length > 2 ? ", dan lainnya" : ""} belum memiliki HPP atau harga jual.`,
        href: "/produk",
        ctaLabel: "Lengkapi",
      });
    }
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

export function pilihDaftarRekomendasiAcademyDashboard(params: {
  effectivePlan: PaketTier;
  passedLessonIds?: string[];
  completedLessonIds?: string[];
  hasBusiness: boolean;
  hasProducts: boolean;
  hasTransactions: boolean;
  maxItems?: number;
}): RekomendasiAcademyDashboard[] {
  const {
    effectivePlan,
    passedLessonIds = [],
    completedLessonIds = [],
    hasBusiness,
    hasProducts,
    hasTransactions,
    maxItems = 2,
  } = params;

  const isPro = effectivePlan === "premium";
  const doneSet = new Set([...passedLessonIds, ...completedLessonIds]);
  const lessons = KURIKULUM_AWAL_CUANKIT.lessons.filter((l) => l.isPublished);
  const trackMap = new Map(
    KURIKULUM_AWAL_CUANKIT.tracks.map((t) => [t.id, t.title])
  );

  // Prioritas materi sesuai kondisi usaha pengguna (aturan sederhana, tanpa AI/LLM)
  let prioritasIds: string[];
  let alasanUtama: string;

  if (!hasBusiness) {
    prioritasIds = isPro
      ? [
          "mulai-mengenal-dunia-usaha",
          "mulai-modal-dan-persiapan",
          "mulai-menghitung-hpp",
          "mulai-menemukan-ide-usaha",
        ]
      : [
          "mulai-mengenal-dunia-usaha",
          "mulai-mengenali-pelanggan-pasar",
          "mulai-menemukan-ide-usaha",
        ];
    alasanUtama =
      "Langkah awal memahami dasar usaha sebelum mulai berjualan.";
  } else if (!hasProducts) {
    prioritasIds = isPro
      ? [
          "mulai-menghitung-hpp",
          "mulai-menentukan-harga-jual",
          "kembang-biaya-dan-keuntungan",
        ]
      : [
          "kembang-biaya-dan-keuntungan",
          "mulai-mengenali-pelanggan-pasar",
          "kembang-ramai-belum-untung",
        ];
    alasanUtama =
      "Membantu Anda menghitung modal produk dan menentukan harga jual yang sehat.";
  } else if (!hasTransactions) {
    prioritasIds = isPro
      ? [
          "kembang-pisah-uang-usaha",
          "kembang-arus-kas-utang-piutang",
          "mulai-menentukan-harga-jual",
        ]
      : [
          "kembang-pisah-uang-usaha",
          "kembang-ramai-belum-untung",
          "kembang-biaya-dan-keuntungan",
        ];
    alasanUtama =
      "Bekal praktis sebelum mencatat penjualan dan pengeluaran usaha harian.";
  } else {
    prioritasIds = isPro
      ? [
          "kembang-arus-kas-utang-piutang",
          "kembang-pengelolaan-stok",
          "kembang-strategi-penjualan",
          "kembang-pengembangan-usaha",
        ]
      : [
          "kembang-ramai-belum-untung",
          "kembang-pisah-uang-usaha",
          "kembang-biaya-dan-keuntungan",
        ];
    alasanUtama =
      "Cocok untuk merapikan kas, stok, dan strategi peningkatan penjualan.";
  }

  const kandidatBisaDiakses = lessons.filter(
    (l) => isPro || l.tier === "gratis"
  );

  const dipilih: typeof lessons = [];
  for (const id of prioritasIds) {
    const found = kandidatBisaDiakses.find(
      (l) => l.id === id && !doneSet.has(l.id)
    );
    if (found && !dipilih.some((x) => x.id === found.id)) {
      dipilih.push(found);
    }
    if (dipilih.length >= maxItems) break;
  }

  // Lengkapi hingga maksimal maxItems dari materi yang belum selesai
  if (dipilih.length < maxItems) {
    for (const l of kandidatBisaDiakses) {
      if (!doneSet.has(l.id) && !dipilih.some((x) => x.id === l.id)) {
        dipilih.push(l);
      }
      if (dipilih.length >= maxItems) break;
    }
  }

  // Fallback bila semua materi selesai
  if (dipilih.length === 0 && kandidatBisaDiakses.length > 0) {
    dipilih.push(...kandidatBisaDiakses.slice(0, maxItems));
  }

  return dipilih.slice(0, maxItems).map((item, idx) => ({
    lessonId: item.id,
    trackTitle: trackMap.get(item.trackId) || "CuanKit Academy",
    title: item.title,
    summary: item.summary,
    durationMinutes: item.durationMinutes,
    tier: item.tier,
    href: `/academy/belajar/${item.id}`,
    alasan:
      idx === 0
        ? alasanUtama
        : "Materi lanjutan yang selaras untuk memperkuat pengelolaan usaha Anda.",
  }));
}

export function pilihRekomendasiAcademyDashboard(params: {
  effectivePlan: PaketTier;
  passedLessonIds?: string[];
  completedLessonIds?: string[];
  hasBusiness: boolean;
  hasProducts: boolean;
  hasTransactions: boolean;
}): RekomendasiAcademyDashboard {
  const list = pilihDaftarRekomendasiAcademyDashboard({
    ...params,
    maxItems: 1,
  });
  return list[0];
}

export type StatusOnboardingPanduan =
  | "not_started"
  | "in_progress"
  | "skipped"
  | "completed";

export function apakahPenggunaLama(params: {
  onboardingStatus?: StatusOnboardingPanduan;
  businessesCount: number;
  legacyBusinessName?: string;
}): boolean {
  const { onboardingStatus, businessesCount, legacyBusinessName } = params;
  if (onboardingStatus === undefined || onboardingStatus === "not_started") {
    return businessesCount > 0 || (legacyBusinessName ?? "").trim() !== "";
  }
  return false;
}

export function apakahHarusTampilOnboarding(params: {
  onboardingStatus?: StatusOnboardingPanduan;
  businessesCount: number;
  legacyBusinessName?: string;
  forceOpen?: boolean;
}): boolean {
  const { onboardingStatus, businessesCount, legacyBusinessName, forceOpen } =
    params;
  if (forceOpen) return true;
  if (onboardingStatus === "completed" || onboardingStatus === "skipped") {
    return false;
  }
  if (onboardingStatus === "in_progress") {
    return true;
  }
  return !apakahPenggunaLama({
    onboardingStatus,
    businessesCount,
    legacyBusinessName,
  });
}

export type KondisiOperasionalDashboard =
  | "belum_ada_usaha"
  | "usaha_tanpa_produk_transaksi"
  | "usaha_ada_produk_tanpa_transaksi"
  | "operasional_aktif";

export function tentukanKondisiOperasionalDashboard(params: {
  hasBusiness: boolean;
  hasProducts: boolean;
  hasTransactions: boolean;
}): KondisiOperasionalDashboard {
  const { hasBusiness, hasProducts, hasTransactions } = params;
  if (!hasBusiness) return "belum_ada_usaha";
  if (!hasProducts && !hasTransactions) return "usaha_tanpa_produk_transaksi";
  if (hasProducts && !hasTransactions) return "usaha_ada_produk_tanpa_transaksi";
  return "operasional_aktif";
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
  | "layoutGrid"
  | "helpCircle";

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
      { href: "/bantuan", label: "Bantuan", icon: "helpCircle" },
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
