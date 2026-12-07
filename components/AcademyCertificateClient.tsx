"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  ShieldAlert,
} from "lucide-react";
import { muatSertifikatByNomor, type AcademyCertificate } from "@/lib/academy";

export default function AcademyCertificateClient({
  certNumber,
}: {
  certNumber: string;
}) {
  const [cert, setCert] = useState<AcademyCertificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    muatSertifikatByNomor(certNumber)
      .then((data) => {
        if (!cancelled) setCert(data);
      })
      .catch(() => {
        if (!cancelled) setCert(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [certNumber]);

  useEffect(() => {
    const origin =
      typeof window !== "undefined" && window.location.origin
        ? window.location.origin
        : "https://www.cuankit.id";
    const url = `${origin}/academy/sertifikat/${certNumber}`;
    setVerifyUrl(url);

    QRCode.toDataURL(url, { width: 160, margin: 1 })
      .then((res) => setQrDataUrl(res))
      .catch(() => setQrDataUrl(""));
  }, [certNumber]);

  async function handleCopyLink() {
    if (!verifyUrl || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleDownloadPdf() {
    if (!cardRef.current || !cert) return;
    setDownloadBusy(true);
    setDownloadError(null);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: "#FFFFFF",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      const yOffset = Math.max(0, (pdf.internal.pageSize.getHeight() - pdfHeight) / 2);
      pdf.addImage(imgData, "PNG", 0, yOffset, pdfWidth, pdfHeight);
      pdf.save(`Sertifikat-${cert.certNumber}.pdf`);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Gagal mengunduh PDF sertifikat. Silakan coba Cetak."
      );
    } finally {
      setDownloadBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="h-96 animate-pulse rounded-2xl bg-paperDark" />
      </div>
    );
  }

  if (!cert) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-surface p-8 text-center shadow-card">
        <ShieldAlert className="mx-auto h-10 w-10 text-muted" />
        <h2 className="mt-3 font-display text-lg font-bold text-ink">
          Sertifikat Tidak Ditemukan
        </h2>
        <p className="mt-2 font-body text-xs leading-relaxed text-muted">
          Nomor sertifikat{" "}
          <span className="font-mono font-semibold text-ink">{certNumber}</span>{" "}
          tidak terdaftar atau tidak valid.
        </p>
        <Link
          href="/academy"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke CuanKit Academy</span>
        </Link>
      </div>
    );
  }

  const tanggalTerbit = cert.issuedAt?.toMillis
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(cert.issuedAt.toMillis()))
    : new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Bar Aksi Verifikasi */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/academy"
          className="inline-flex items-center gap-1.5 font-body text-xs font-semibold text-forest hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke CuanKit Academy</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{copied ? "Tautan Disalin ✓" : "Salin Tautan Verifikasi"}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            disabled={downloadBusy}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloadBusy ? "Menyiapkan PDF..." : "Unduh PDF"}</span>
          </button>
        </div>
      </div>

      {downloadError && (
        <p
          role="alert"
          className="rounded-xl border border-ledger/20 bg-ledger/5 px-4 py-2.5 font-body text-xs text-ledger"
        >
          {downloadError}
        </p>
      )}

      {/* Status Verifikasi */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-5 py-3 print:hidden ${
          cert.isRevoked
            ? "border-ledger/25 bg-ledger/5 text-ledger"
            : "border-forest/25 bg-forest-soft/60 text-forest-dark"
        }`}
      >
        <div className="inline-flex items-center gap-2 font-body text-xs font-semibold">
          {cert.isRevoked ? (
            <>
              <ShieldAlert className="h-4 w-4" />
              <span>Status Sertifikat: Dicabut oleh Admin CuanKit Academy</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-forest" />
              <span>Status Sertifikat: Terverifikasi Sah di CuanKit Academy</span>
            </>
          )}
        </div>
        <span className="font-mono text-xs font-bold">{cert.certNumber}</span>
      </div>

      {/* Kartu Sertifikat */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-2xl border-2 border-forest-dark/30 bg-surface p-8 shadow-card sm:p-12"
      >
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-ink/15 pb-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-forest">
              CuanKit Academy · Sertifikat Penyelesaian
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              Belajar Usaha, Selangkah Lebih Maju.
            </h2>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-dark text-white">
            <Award className="h-6 w-6" />
          </div>
        </div>

        <div className="py-8">
          <p className="font-body text-xs uppercase tracking-wider text-muted">
            Diberikan kepada:
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
            {cert.recipientName}
          </p>
          <p className="mt-4 font-body text-sm leading-relaxed text-ink/85">
            Atas penyelesaian pembelajaran dan kelulusan kuis evaluasi pada program{" "}
            <strong className="text-forest-dark">{cert.programTitle}</strong>{" "}
            {cert.trackTitle && cert.programType === "modul"
              ? `(Jalur ${cert.trackTitle}) `
              : ""}
            di platform microlearning CuanKit Academy.
          </p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-ink/15 pt-6">
          <div className="space-y-1.5 font-body text-xs">
            <p className="text-muted">
              Tanggal Penyelesaian:{" "}
              <strong className="font-semibold text-ink">{tanggalTerbit}</strong>
            </p>
            <p className="text-muted">
              Nomor Sertifikat:{" "}
              <strong className="font-mono font-bold text-ink">
                {cert.certNumber}
              </strong>
            </p>
            <p className="text-muted">
              Jenis Program:{" "}
              <strong className="capitalize text-ink">{cert.programType}</strong>
            </p>
            <p className="max-w-lg pt-2 text-[11px] leading-relaxed text-muted">
              {cert.disclaimerText}
            </p>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR verifikasi sertifikat ${cert.certNumber}`}
                className="h-24 w-24 rounded-lg border border-ink/15 bg-white p-1"
              />
            )}
            <span className="font-mono text-[10px] text-muted">
              Pindai untuk verifikasi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
