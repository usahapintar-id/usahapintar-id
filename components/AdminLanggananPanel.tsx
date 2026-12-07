"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, GraduationCap, RefreshCw, Search, Shield, UserCheck, XCircle } from "lucide-react";
import { useFirebaseAuth, type UserProfileData } from "@/components/FirebaseProvider";
import {
  aktifkanProManualAdmin,
  ambilDaftarPenggunaTerbaruAdmin,
  ambilRiwayatAktivasiAdmin,
  cariPenggunaUntukAdmin,
  hitungJadwalLanggananAdmin,
  nonaktifkanProManualAdmin,
  type ModeAktivasiAdmin,
  type SubscriptionLogRecord,
} from "@/lib/adminLangganan";
import { evaluasiStatusLangganan, formatTanggalLanggananID } from "@/lib/paket";

export default function AdminLanggananPanel() {
  const { user, isAdmin } = useFirebaseAuth();

  const [cari, setCari] = useState("");
  const [daftarUser, setDaftarUser] = useState<UserProfileData[]>([]);
  const [riwayatLog, setRiwayatLog] = useState<SubscriptionLogRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [dipilih, setDipilih] = useState<UserProfileData | null>(null);
  const [durasiHari, setDurasiHari] = useState(30);
  const [modeAktivasi, setModeAktivasi] = useState<ModeAktivasiAdmin>("perpanjang");
  const [catatanBayar, setCatatanBayar] = useState("");
  const [busyAksi, setBusyAksi] = useState(false);
  const [pesan, setPesan] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const muatAwal = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [users, logs] = await Promise.all([
        ambilDaftarPenggunaTerbaruAdmin(15),
        ambilRiwayatAktivasiAdmin(10),
      ]);
      setDaftarUser(users);
      setRiwayatLog(logs);
      setDipilih((prev) =>
        prev ? users.find((u) => u.uid === prev.uid) ?? prev : users[0] ?? null
      );
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal memuat daftar pengguna.",
      });
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void muatAwal();
    }
  }, [isAdmin, muatAwal]);

  if (!isAdmin || !user) return null;

  const infoDipilih = dipilih ? evaluasiStatusLangganan(dipilih) : null;
  const jadwalPratinjau = dipilih
    ? hitungJadwalLanggananAdmin({
        profilSekarang: dipilih,
        durasiHari,
        mode: modeAktivasi,
      })
    : null;

  async function handleCari(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPesan(null);
    try {
      const hasil = await cariPenggunaUntukAdmin(cari);
      setDaftarUser(hasil);
      setDipilih(hasil[0] ?? null);
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal mencari akun pengguna.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleAktifkanPro() {
    if (!dipilih || !user) return;
    setBusyAksi(true);
    setPesan(null);
    try {
      const { endAt, diperpanjangDariAktif } = await aktifkanProManualAdmin({
        targetUid: dipilih.uid,
        targetEmail: dipilih.email,
        durasiHari,
        paymentNote: catatanBayar,
        adminUid: user.uid,
        adminEmail: user.email || "cuantrick@gmail.com",
        mode: modeAktivasi,
      });
      setCatatanBayar("");
      setPesan({
        tipe: "sukses",
        teks: diperpanjangDariAktif
          ? `CuanKit Pro untuk ${dipilih.email} diperpanjang +${durasiHari} hari hingga ${formatTanggalLanggananID(
              endAt.getTime()
            )}.`
          : `CuanKit Pro untuk ${dipilih.email} aktif hingga ${formatTanggalLanggananID(
              endAt.getTime()
            )}.`,
      });
      await muatAwal();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal mengaktifkan CuanKit Pro secara manual.",
      });
    } finally {
      setBusyAksi(false);
    }
  }

  async function handleKembalikanGratis() {
    if (!dipilih || !user) return;
    setBusyAksi(true);
    setPesan(null);
    try {
      await nonaktifkanProManualAdmin({
        targetUid: dipilih.uid,
        targetEmail: dipilih.email,
        statusAkhir: "expired",
        paymentNote: catatanBayar || "Masa langganan Pro diakhiri oleh admin",
        adminUid: user.uid,
        adminEmail: user.email || "cuantrick@gmail.com",
      });
      setCatatanBayar("");
      setPesan({
        tipe: "sukses",
        teks: `Akun ${dipilih.email} dikembalikan ke status Gratis.`,
      });
      await muatAwal();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal mengubah status akun ke Gratis.",
      });
    } finally {
      setBusyAksi(false);
    }
  }

  return (
    <section
      aria-label="Panel Admin Aktivasi Pro Manual"
      className="rounded-2xl border border-forest/35 bg-surface p-6 shadow-card sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
            <Shield className="h-4 w-4" />
            <span>Panel Admin · Verifikasi Pembayaran Manual</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-semibold text-ink">
            Aktivasi CuanKit Pro Pengguna
          </h2>
          <p className="mt-1 font-body text-xs text-muted">
            Cari pengguna berdasarkan email atau UID, lalu aktifkan masa berlaku Pro setelah pembayaran diverifikasi manual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/academy"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-forest/30 bg-forest-soft px-3 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Admin Academy</span>
          </Link>

          <button
            type="button"
            onClick={() => void muatAwal()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3 font-body text-xs font-semibold text-ink transition hover:border-forest/40 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleCari} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="admin-cari-user" className="sr-only">
            Email atau UID pengguna
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="admin-cari-user"
            type="text"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari email lengkap atau UID pengguna..."
            className="h-10 w-full rounded-xl border border-ink/15 bg-paper pl-9 pr-3 font-body text-xs text-ink focus:border-forest focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest-dark px-4 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Cari Akun</span>
        </button>
      </form>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Daftar Pengguna */}
        <div className="space-y-2">
          <p className="font-body text-xs font-semibold text-ink">
            Daftar Akun ({daftarUser.length})
          </p>
          {daftarUser.length === 0 ? (
            <p className="rounded-xl border border-ink/10 bg-paper px-4 py-3 font-body text-xs text-muted">
              Pengguna belum ditemukan. Pastikan email atau UID sudah benar.
            </p>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {daftarUser.map((u) => {
                const info = evaluasiStatusLangganan(u);
                const terpilih = dipilih?.uid === u.uid;
                return (
                  <button
                    key={u.uid}
                    type="button"
                    onClick={() => setDipilih(u)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      terpilih
                        ? "border-forest bg-forest-soft/60"
                        : "border-ink/10 bg-paper hover:border-forest/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-body text-xs font-semibold text-ink">
                        {u.displayName || "Pemilik Usaha"}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[11px] font-semibold ${
                          info.effectivePlan === "premium"
                            ? "text-forest"
                            : "text-muted"
                        }`}
                      >
                        {info.effectivePlan === "premium"
                          ? `Pro (s/d ${formatTanggalLanggananID(info.endAtMs)})`
                          : info.isExpired
                          ? "Kedaluwarsa (Gratis)"
                          : "Gratis"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-body text-[11px] text-muted">
                      {u.email}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Form Aktivasi */}
        <div className="rounded-xl border border-ink/10 bg-paper p-4">
          {!dipilih ? (
            <p className="font-body text-xs text-muted">
              Pilih salah satu akun di sebelah kiri untuk mengaktifkan atau mengelola masa berlaku CuanKit Pro.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-ink/10 pb-3">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-ink">
                    <UserCheck className="h-4 w-4 text-forest" />
                    <span className="truncate">{dipilih.displayName}</span>
                  </p>
                  <p className="truncate font-body text-xs text-muted">
                    {dipilih.email}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">
                    UID: {dipilih.uid}
                  </p>
                  {infoDipilih && (
                    <p className="mt-1 font-body text-[11px] text-ink">
                      Status saat ini:{" "}
                      <span className="font-mono font-semibold text-forest-dark">
                        {infoDipilih.isProActive
                          ? `Pro aktif s/d ${formatTanggalLanggananID(infoDipilih.endAtMs)} (${infoDipilih.sisaHari ?? 0} hr)`
                          : infoDipilih.isExpired
                          ? "Kedaluwarsa (Gratis)"
                          : "Gratis"}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {infoDipilih?.isProActive && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModeAktivasi("perpanjang")}
                    className={`rounded-lg border px-2.5 py-2 text-left font-body text-xs font-semibold transition ${
                      modeAktivasi === "perpanjang"
                        ? "border-forest bg-forest-soft text-forest-dark"
                        : "border-ink/10 bg-surface text-muted hover:text-ink"
                    }`}
                  >
                    Perpanjang dari Sisa Waktu
                  </button>
                  <button
                    type="button"
                    onClick={() => setModeAktivasi("atur_ulang")}
                    className={`rounded-lg border px-2.5 py-2 text-left font-body text-xs font-semibold transition ${
                      modeAktivasi === "atur_ulang"
                        ? "border-forest bg-forest-soft text-forest-dark"
                        : "border-ink/10 bg-surface text-muted hover:text-ink"
                    }`}
                  >
                    Mulai Ulang dari Hari Ini
                  </button>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {[
                  { hari: 30, label: "30 Hari (1 Bln)" },
                  { hari: 90, label: "90 Hari (3 Bln)" },
                  { hari: 365, label: "365 Hari (1 Thn)" },
                ].map((opsi) => (
                  <button
                    key={opsi.hari}
                    type="button"
                    onClick={() => setDurasiHari(opsi.hari)}
                    className={`rounded-lg border px-2.5 py-2 font-body text-xs font-semibold transition ${
                      durasiHari === opsi.hari
                        ? "border-forest bg-forest-soft text-forest-dark"
                        : "border-ink/10 bg-surface text-muted hover:text-ink"
                    }`}
                  >
                    {opsi.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-durasi-hari"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Durasi Aktif (Hari)
                  </label>
                  <input
                    id="admin-durasi-hari"
                    type="number"
                    min={1}
                    max={3650}
                    value={durasiHari}
                    onChange={(e) =>
                      setDurasiHari(
                        Math.min(3650, Math.max(1, Number(e.target.value) || 1))
                      )
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-ink/15 bg-surface px-3 font-mono text-xs text-ink focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-catatan-bayar"
                    className="block font-body text-xs font-semibold text-ink"
                  >
                    Catatan Verifikasi Pembayaran
                  </label>
                  <input
                    id="admin-catatan-bayar"
                    type="text"
                    maxLength={300}
                    value={catatanBayar}
                    onChange={(e) => setCatatanBayar(e.target.value)}
                    placeholder="Contoh: Transfer QRIS Rp19.900 terverifikasi"
                    className="mt-1 h-10 w-full rounded-xl border border-ink/15 bg-surface px-3 font-body text-xs text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>

              {jadwalPratinjau && (
                <p className="rounded-lg border border-forest/20 bg-forest-soft/50 px-3 py-2 font-body text-[11px] text-forest-dark">
                  {jadwalPratinjau.diperpanjangDariAktif
                    ? `Masa aktif Pro akan diperpanjang +${jadwalPratinjau.hariAman} hari hingga `
                    : `Pro akan berlaku ${jadwalPratinjau.hariAman} hari hingga `}
                  <span className="font-mono font-semibold">
                    {formatTanggalLanggananID(jadwalPratinjau.endAt.getTime())}
                  </span>
                  .
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyAksi}
                  onClick={() => void handleAktifkanPro()}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {busyAksi
                      ? "Memproses..."
                      : jadwalPratinjau?.diperpanjangDariAktif
                      ? `Perpanjang Pro (+${durasiHari} Hari)`
                      : `Aktifkan Pro (${durasiHari} Hari)`}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={busyAksi}
                  onClick={() => void handleKembalikanGratis()}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3.5 py-2 font-body text-xs font-semibold text-muted transition hover:border-ledger/40 hover:text-ledger disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Set Gratis</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {pesan && (
        <p
          role={pesan.tipe === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl px-4 py-2.5 font-body text-xs font-medium ${
            pesan.tipe === "error"
              ? "border border-ledger/20 bg-ledger/5 text-ledger"
              : "border border-forest/20 bg-forest-soft text-forest"
          }`}
        >
          {pesan.teks}
        </p>
      )}

      {riwayatLog.length > 0 && (
        <div className="mt-6 border-t border-ink/10 pt-4">
          <p className="font-body text-xs font-semibold text-ink">
            Riwayat Aktivasi Terbaru
          </p>
          <div className="mt-2 space-y-1.5">
            {riwayatLog.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink/10 bg-paper px-3 py-2 font-body text-[11px]"
              >
                <span className="truncate font-medium text-ink">
                  {log.targetEmail} ·{" "}
                  <span className="font-mono text-forest">
                    {log.plan === "premium"
                      ? `Pro (${log.durationDays} hr)`
                      : `Gratis (${log.subscriptionStatus})`}
                  </span>
                </span>
                <span className="truncate text-muted">{log.paymentNote}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
