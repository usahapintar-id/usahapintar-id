"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  CreditCard,
  FileSpreadsheet,
  Info,
  Mail,
  PackageCheck,
} from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import { formatRupiah } from "@/lib/hitung";
import {
  METODE_PEMBAYARAN_INDONESIA,
  type CheckoutIntentResponse,
  type MetodeBayarLangganan,
} from "@/lib/paket";
import {
  DAFTAR_PRODUK_DIGITAL,
  tautanPesanProdukDigital,
  type ProdukDigitalItem,
} from "@/lib/produkDigital";

export default function ProdukDigitalClient() {
  const { user } = useFirebaseAuth();
  const [metode, setMetode] = useState<MetodeBayarLangganan>("qris");
  const [sedangMemprosesId, setSedangMemprosesId] = useState<string | null>(null);
  const [responCheckout, setResponCheckout] = useState<{
    produk: ProdukDigitalItem;
    hasil: CheckoutIntentResponse;
  } | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  async function handleCheckoutProduk(produk: ProdukDigitalItem) {
    setSedangMemprosesId(produk.id);
    setPesanError(null);
    setResponCheckout(null);
    try {
      const res = await fetch("/api/pembayaran/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemTipe: "produk",
          itemId: produk.id,
          metode,
          email: user?.email || undefined,
        }),
      });
      const data = (await res.json()) as CheckoutIntentResponse & { error?: string };
      if (!res.ok) {
        setPesanError(data.error || "Gagal memeriksa jalur pembayaran.");
        return;
      }
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }
      setResponCheckout({ produk, hasil: data });
    } catch {
      setPesanError("Gagal menghubungi server pembayaran. Coba lagi sesaat lagi.");
    } finally {
      setSedangMemprosesId(null);
    }
  }

  const labelMetodeAktif =
    METODE_PEMBAYARAN_INDONESIA.find((m) => m.id === metode)?.label || "QRIS";

  return (
    <div className="space-y-8">
      {/* Header Ringkas */}
      <div className="rounded-2xl bg-forest-dark p-6 text-white sm:p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-white/75">
          Kit Siap Pakai UMKM
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Template HPP, Pembukuan Kas &amp; Panduan Usaha
        </h2>
        <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-white/85">
          File Excel, Google Sheets, dan E-Book panduan praktis untuk merapikan harga jual dan pembukuan usaha tanpa menyusun rumus dari nol.
        </p>

        {/* Pilih Preferensi Pembayaran */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="font-body text-xs font-medium text-white/80">
            Metode bayar pilihan:
          </span>
          <div
            role="group"
            aria-label="Pilih metode pembayaran produk digital"
            className="inline-flex flex-wrap gap-1.5"
          >
            {METODE_PEMBAYARAN_INDONESIA.map((m) => {
              const aktif = metode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetode(m.id)}
                  className={`min-h-[38px] rounded-xl px-3.5 font-body text-xs font-semibold transition ${
                    aktif
                      ? "bg-white text-forest-dark"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Feedback Checkout Jujur */}
      {pesanError && (
        <div
          role="alert"
          className="rounded-2xl border border-ledger/30 bg-ledger/5 p-4 font-body text-sm text-ledger"
        >
          {pesanError}
        </div>
      )}

      {responCheckout && (
        <div
          role="status"
          className="rounded-2xl border border-forest/30 bg-forest-soft p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-body text-sm font-semibold text-forest-dark">
                <Info className="h-4 w-4 shrink-0 text-forest" />
                <span>
                  {responCheckout.produk.nama} ·{" "}
                  <span className="font-mono tabular-nums">
                    {formatRupiah(responCheckout.hasil.nominal)}
                  </span>
                </span>
              </div>
              <p className="font-body text-xs leading-relaxed text-ink/80">
                {responCheckout.hasil.pesan}
              </p>
            </div>
            <a
              href={tautanPesanProdukDigital(
                responCheckout.produk,
                labelMetodeAktif,
                user?.email || undefined
              )}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-xs font-semibold text-white transition hover:bg-forest"
            >
              <Mail className="h-4 w-4" />
              <span>Pesan via Email Resmi</span>
            </a>
          </div>
        </div>
      )}

      {/* Katalog Produk Digital */}
      <div className="grid gap-5 lg:grid-cols-3">
        {DAFTAR_PRODUK_DIGITAL.map((produk) => {
          const isPaket = produk.kategori === "paket";
          const sedangProses = sedangMemprosesId === produk.id;

          return (
            <article
              key={produk.id}
              className={`flex flex-col justify-between rounded-2xl border bg-surface p-6 shadow-card ${
                isPaket ? "border-forest/40" : "border-ink/10"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-forest">
                    {produk.kategoriLabel}
                  </span>
                  {produk.kategori === "paket" ? (
                    <PackageCheck className="h-4 w-4 shrink-0 text-forest" />
                  ) : produk.kategori === "panduan" ? (
                    <BookOpen className="h-4 w-4 shrink-0 text-forest" />
                  ) : (
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-forest" />
                  )}
                </div>

                <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                  {produk.nama}
                </h3>
                <p className="mt-2 font-body text-sm leading-relaxed text-muted">
                  {produk.ringkas}
                </p>

                <p className="mt-3 font-mono text-[11px] text-muted">
                  {produk.format} · {produk.cocokUntuk}
                </p>

                <div className="mt-4 border-y border-ink/10 py-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-2xl font-bold tabular-nums text-ink">
                      {formatRupiah(produk.harga)}
                    </span>
                    {produk.hargaCoret && (
                      <span className="font-mono text-xs tabular-nums text-muted line-through">
                        {formatRupiah(produk.hargaCoret)}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-body text-[11px] text-muted">
                    Sekali bayar · Akses &amp; file dikirim via email
                  </p>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {produk.isiPaket.map((isi) => (
                    <li key={isi} className="flex items-start gap-2 text-xs leading-relaxed">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                      <span className="font-body text-ink/90">{isi}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2 pt-2">
                <button
                  type="button"
                  disabled={sedangProses}
                  onClick={() => void handleCheckoutProduk(produk)}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-body text-sm font-semibold transition disabled:opacity-50 ${
                    isPaket
                      ? "bg-forest-dark text-white hover:bg-forest"
                      : "bg-forest text-white hover:bg-forest-light"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>
                    {sedangProses ? "Memeriksa..." : `Pesan (${labelMetodeAktif})`}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Ajak ke CuanKit Pro */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold text-forest">
            Langganan Aplikasi · Rp 19.900 / bulan
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-ink">
            Butuh laporan lanjutan, ekspor CSV &amp; backup data otomatis?
          </h3>
          <p className="mt-1 font-body text-xs text-muted">
            Aktifkan CuanKit Pro untuk riwayat transaksi lengkap dan pencadangan data usaha.
          </p>
        </div>
        <Link
          href="/paket"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-forest bg-forest-soft px-5 py-2.5 font-body text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
        >
          <span>Lihat CuanKit Pro</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
