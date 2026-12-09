"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Package,
  Plus,
  Receipt,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { UserProfileData } from "@/components/FirebaseProvider";
import {
  buatProfilUsahaFirestore,
  KATEGORI_USAHA_UMUM,
  type BusinessProfileRecord,
} from "@/lib/profilUsaha";

interface OnboardingPanduanProps {
  uid: string;
  profile: UserProfileData | null;
  activeBusiness: BusinessProfileRecord | null;
  businessesCount: number;
  productsCount: number;
  isProActive: boolean;
  initialStep?: 1 | 2 | 3 | 4 | 5;
  onStart: () => Promise<void>;
  onSkip: () => Promise<void>;
  onComplete: () => Promise<void>;
}

const JUDUL_LANGKAH: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "Sambutan",
  2: "Buat Profil Usaha",
  3: "Tambahkan Produk",
  4: "Hitung Modal Produk",
  5: "Aktivitas Pertama",
};

export default function OnboardingPanduan({
  uid,
  profile,
  activeBusiness,
  businessesCount,
  productsCount,
  isProActive,
  initialStep = 1,
  onStart,
  onSkip,
  onComplete,
}: OnboardingPanduanProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(initialStep);
  const [busyAction, setBusyAction] = useState(false);

  // Form Profil Usaha (Langkah 2)
  const [namaUsaha, setNamaUsaha] = useState("");
  const [kategoriUsaha, setKategoriUsaha] = useState<string>(
    KATEGORI_USAHA_UMUM[0]
  );
  const [deskripsiUsaha, setDeskripsiUsaha] = useState("");
  const [alamatUsaha, setAlamatUsaha] = useState("");
  const [waUsaha, setWaUsaha] = useState("");
  const [savingUsaha, setSavingUsaha] = useState(false);
  const [errorUsaha, setErrorUsaha] = useState<string | null>(null);

  useEffect(() => {
    if (businessesCount === 0 && profile?.businessName && !namaUsaha) {
      setNamaUsaha(profile.businessName);
      setAlamatUsaha(profile.businessAddress || "");
      setWaUsaha(profile.businessPhone || "");
    }
  }, [businessesCount, profile, namaUsaha]);

  async function handleMulaiSekarang() {
    setBusyAction(true);
    try {
      await onStart();
      setStep(2);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleLewatiSemua() {
    setBusyAction(true);
    try {
      await onSkip();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSelesai() {
    setBusyAction(true);
    try {
      await onComplete();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSimpanUsahaStep2(e: React.FormEvent) {
    e.preventDefault();
    setErrorUsaha(null);
    const trimmed = namaUsaha.trim();
    if (!trimmed) {
      setErrorUsaha("Masukkan nama usaha Anda terlebih dahulu.");
      return;
    }

    setSavingUsaha(true);
    try {
      await buatProfilUsahaFirestore({
        uid,
        setSebagaiAktif: true,
        input: {
          name: trimmed,
          category: kategoriUsaha,
          description: deskripsiUsaha.trim(),
          address: alamatUsaha.trim(),
          phone: waUsaha.trim(),
          logoData: profile?.businessLogoData || "",
          startedAt: "",
          isActive: true,
        },
      });
      setStep(3);
    } catch (err) {
      setErrorUsaha(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan profil usaha. Silakan coba lagi."
      );
    } finally {
      setSavingUsaha(false);
    }
  }

  const progresPersen = step * 20;

  return (
    <section
      aria-label="Panduan awal pengguna CuanKit"
      className="rounded-2xl border border-forest/25 bg-surface p-5 shadow-card sm:p-7"
    >
      {/* Bar Kemajuan Onboarding */}
      <div className="mb-5 border-b border-ink/10 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
            Panduan Awal · Langkah {step} dari 5 · {JUDUL_LANGKAH[step]}
          </p>
          <button
            type="button"
            disabled={busyAction || savingUsaha}
            onClick={() => void handleLewatiSemua()}
            className="min-h-[36px] font-body text-xs font-semibold text-muted transition hover:text-ink disabled:opacity-50"
          >
            Nanti Saja
          </button>
        </div>
        <div
          aria-hidden="true"
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-paperDark"
        >
          <div
            className="h-full rounded-full bg-forest transition-all duration-300"
            style={{ width: `${progresPersen}%` }}
          />
        </div>
      </div>

      {/* Langkah 1 — Sambutan */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-soft text-forest">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                Selamat datang di CuanKit!
              </h2>
              <p className="mt-1.5 max-w-2xl font-body text-sm leading-relaxed text-muted">
                Mulai kelola usaha Anda dengan lebih mudah. Siapkan usaha Anda
                dalam beberapa langkah sederhana.
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 rounded-xl border border-ink/10 bg-paper p-4 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[11px] font-semibold text-forest">
                01. Profil Usaha
              </p>
              <p className="mt-0.5 font-body text-xs text-muted">
                Siapkan nama dan identitas toko untuk kop nota &amp; pembukuan.
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold text-forest">
                02. Produk &amp; HPP
              </p>
              <p className="mt-0.5 font-body text-xs text-muted">
                Simpan daftar produk dan hitung modal pokok agar tidak merugi.
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold text-forest">
                03. Mulai Mencatat
              </p>
              <p className="mt-0.5 font-body text-xs text-muted">
                Buat nota penjualan pertama atau catat pengeluaran usaha harian.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleMulaiSekarang()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-50"
            >
              <span>Mulai Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleLewatiSemua()}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-ink/15 bg-surface px-4 font-body text-sm font-semibold text-ink transition hover:border-ink/30 disabled:opacity-50"
            >
              Nanti Saja
            </button>
          </div>
        </div>
      )}

      {/* Langkah 2 — Buat Profil Usaha */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                Siapkan Profil Usaha Anda
              </h2>
              <p className="mt-1 font-body text-xs leading-relaxed text-muted sm:text-sm">
                Data ini digunakan untuk kop nota penjualan, daftar produk, dan
                pemisahan pencatatan bila nanti Anda memiliki lebih dari satu usaha.
              </p>
            </div>
          </div>

          {businessesCount > 0 && activeBusiness ? (
            <div className="space-y-4 rounded-xl border border-forest/25 bg-forest-soft/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-forest">
                    Profil Usaha Sudah Tersedia
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-ink">
                    {activeBusiness.name}
                  </p>
                  <p className="font-body text-xs text-muted">
                    {activeBusiness.category}
                    {activeBusiness.phone ? ` · ${activeBusiness.phone}` : ""}
                  </p>
                </div>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-forest" />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest"
                >
                  <span>Gunakan Usaha Ini &amp; Lanjut</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/profil-usaha"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-forest/40"
                >
                  Ubah atau Tambah Usaha Lain
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSimpanUsahaStep2}
              className="grid gap-3 sm:grid-cols-2"
            >
              <div>
                <label
                  htmlFor="onb-nama-usaha"
                  className="block font-body text-xs font-semibold text-ink"
                >
                  Nama Usaha *
                </label>
                <input
                  id="onb-nama-usaha"
                  type="text"
                  required
                  maxLength={120}
                  value={namaUsaha}
                  onChange={(e) => setNamaUsaha(e.target.value)}
                  placeholder="Contoh: Warung Mbak Sari"
                  className="app-input mt-1.5 min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-jenis-usaha"
                  className="block font-body text-xs font-semibold text-ink"
                >
                  Jenis Usaha
                </label>
                <select
                  id="onb-jenis-usaha"
                  value={kategoriUsaha}
                  onChange={(e) => setKategoriUsaha(e.target.value)}
                  className="app-input mt-1.5 min-h-[44px]"
                >
                  {KATEGORI_USAHA_UMUM.map((kat) => (
                    <option key={kat} value={kat}>
                      {kat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="onb-deskripsi-usaha"
                  className="block font-body text-xs font-semibold text-ink"
                >
                  Deskripsi Singkat (opsional)
                </label>
                <input
                  id="onb-deskripsi-usaha"
                  type="text"
                  maxLength={240}
                  value={deskripsiUsaha}
                  onChange={(e) => setDeskripsiUsaha(e.target.value)}
                  placeholder="Contoh: Jual nasi goreng, mie ayam, dan minuman segar"
                  className="app-input mt-1.5 min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-alamat-usaha"
                  className="block font-body text-xs font-semibold text-ink"
                >
                  Alamat Usaha (opsional)
                </label>
                <input
                  id="onb-alamat-usaha"
                  type="text"
                  maxLength={240}
                  value={alamatUsaha}
                  onChange={(e) => setAlamatUsaha(e.target.value)}
                  placeholder="Contoh: Jl. Merdeka No. 12, Bandung"
                  className="app-input mt-1.5 min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-wa-usaha"
                  className="block font-body text-xs font-semibold text-ink"
                >
                  Nomor WhatsApp (opsional)
                </label>
                <input
                  id="onb-wa-usaha"
                  type="tel"
                  maxLength={32}
                  value={waUsaha}
                  onChange={(e) => setWaUsaha(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="app-input mt-1.5 min-h-[44px]"
                />
              </div>

              {errorUsaha && (
                <p
                  role="alert"
                  className="sm:col-span-2 font-body text-xs font-medium text-ledger"
                >
                  {errorUsaha}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-ink/30"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex min-h-[44px] items-center px-3 font-body text-xs font-semibold text-muted transition hover:text-ink"
                  >
                    Lewati Langkah Ini
                  </button>
                  <button
                    type="submit"
                    disabled={savingUsaha}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {savingUsaha
                        ? "Menyimpan..."
                        : "Simpan Usaha & Lanjut"}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Langkah 3 — Tambahkan Produk */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                Tambahkan Produk Usaha Anda
              </h2>
              <p className="mt-1 font-body text-xs leading-relaxed text-muted sm:text-sm">
                Produk yang Anda simpan di Pusat Data Produk akan otomatis
                muncul saat menghitung HPP, membuat nota penjualan, mengelola
                stok barang, dan menyusun katalog digital.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-ink/10 bg-paper p-4">
            {productsCount > 0 ? (
              <p className="flex items-center gap-2 font-body text-xs font-semibold text-forest-dark sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                <span>
                  Sudah ada {productsCount} produk tersimpan untuk usaha aktif
                  Anda.
                </span>
              </p>
            ) : (
              <p className="font-body text-xs text-muted sm:text-sm">
                Belum perlu memasukkan semua barang sekaligus. Cukup mulai dari
                1–3 produk terlaris Anda terlebih dahulu.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-ink/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/produk?tambah=1"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Produk</span>
              </Link>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest"
              >
                <span>{productsCount > 0 ? "Lanjut" : "Lewati Langkah Ini"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Langkah 4 — Hitung Modal Produk */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                Hitung Modal Pokok (HPP) Produk
              </h2>
              <p className="mt-1 font-body text-xs leading-relaxed text-muted sm:text-sm">
                Banyak usaha terlihat ramai tapi untungnya tipis karena biaya
                bahan, kemasan, gas/listrik, atau tenaga kerja lupa dihitung.
                Kalkulator HPP membantu Anda menentukan harga jual yang aman dan
                menguntungkan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-ink/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/kalkulator-hpp#kalkulator"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
              >
                <Calculator className="h-4 w-4" />
                <span>Hitung Modal Sekarang</span>
              </Link>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-xs font-semibold text-white transition hover:bg-forest"
              >
                <span>Lanjut ke Langkah Terakhir</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Langkah 5 — Aktivitas Pertama */}
      {step === 5 && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                Pilih Aktivitas Pertama Anda
              </h2>
              <p className="mt-1 font-body text-xs leading-relaxed text-muted sm:text-sm">
                Usaha Anda siap dijalankan bersama CuanKit. Pilih salah satu
                aktivitas di bawah ini, atau langsung masuk ke dashboard utama.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Link
              href="/generator-nota"
              className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-3.5 transition hover:border-forest/40"
            >
              <span className="flex items-center gap-2.5">
                <Receipt className="h-4 w-4 shrink-0 text-forest" />
                <span>
                  <span className="block font-body text-xs font-semibold text-ink sm:text-sm">
                    Buat Nota Penjualan
                  </span>
                  <span className="block font-body text-[11px] text-muted">
                    Cetak PDF &amp; kirim WhatsApp
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
            </Link>

            <Link
              href="/buku-kas?jenis=keluar"
              className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-3.5 transition hover:border-forest/40"
            >
              <span className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 shrink-0 text-ledger" />
                <span>
                  <span className="block font-body text-xs font-semibold text-ink sm:text-sm">
                    Catat Pengeluaran
                  </span>
                  <span className="block font-body text-[11px] text-muted">
                    {isProActive ? "Catat belanja & modal" : "Buku Kas · Pro"}
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
            </Link>

            <Link
              href="/produk"
              className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-3.5 transition hover:border-forest/40"
            >
              <span className="flex items-center gap-2.5">
                <Package className="h-4 w-4 shrink-0 text-forest" />
                <span>
                  <span className="block font-body text-xs font-semibold text-ink sm:text-sm">
                    Kelola Produk
                  </span>
                  <span className="block font-body text-[11px] text-muted">
                    Atur harga &amp; daftar barang
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-4 font-body text-xs font-semibold text-ink transition hover:border-ink/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleSelesai()}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-forest-dark px-5 font-body text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Selesai &amp; Masuk Dashboard</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
