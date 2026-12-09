"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  ShieldAlert,
} from "lucide-react";
import { muatSertifikatByNomor, type AcademyCertificate } from "@/lib/academy";

function CornerFiligree({
  position,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  const rotateMap: Record<typeof position, string> = {
    "top-left": "top-3 left-3 rotate-0",
    "top-right": "top-3 right-3 rotate-90",
    "bottom-right": "bottom-3 right-3 rotate-180",
    "bottom-left": "bottom-3 left-3 -rotate-90",
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={`pointer-events-none absolute h-11 w-11 sm:h-14 sm:w-14 ${rotateMap[position]}`}
      fill="none"
    >
      <path
        d="M4 44V8C4 5.79086 5.79086 4 8 4H44"
        stroke="#14532D"
        strokeWidth="2.2"
      />
      <path
        d="M11 36V13C11 11.8954 11.8954 11 13 11H36"
        stroke="#B5892E"
        strokeWidth="1.4"
      />
      <path d="M4 20H18M20 4V18" stroke="#B5892E" strokeWidth="1" opacity="0.7" />
      <polygon points="11,4 15,8 11,12 7,8" fill="#B5892E" />
      <circle cx="20" cy="20" r="2.2" fill="#14532D" />
    </svg>
  );
}

function GeometricWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 360"
      className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 opacity-[0.045] sm:h-[360px] sm:w-[360px]"
      fill="none"
    >
      <circle cx="180" cy="180" r="168" stroke="#14532D" strokeWidth="1.5" />
      <circle
        cx="180"
        cy="180"
        r="146"
        stroke="#B5892E"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle cx="180" cy="180" r="118" stroke="#14532D" strokeWidth="1.2" />
      <circle cx="180" cy="180" r="84" stroke="#B5892E" strokeWidth="1" />
      <polygon
        points="180,20 205,155 340,180 205,205 180,340 155,205 20,180 155,155"
        stroke="#14532D"
        strokeWidth="1.2"
      />
      <polygon
        points="180,58 228,132 302,180 228,228 180,302 132,228 58,180 132,132"
        stroke="#B5892E"
        strokeWidth="1"
      />
      <rect
        x="130"
        y="130"
        width="100"
        height="100"
        transform="rotate(45 180 180)"
        stroke="#14532D"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function OfficialIssuerSeal({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 96"
      className={compact ? "h-14 w-14" : "h-14 w-14 sm:h-16 sm:w-16"}
      fill="none"
    >
      <circle cx="48" cy="48" r="44" fill="#FBF8F0" stroke="#14532D" strokeWidth="2" />
      <circle
        cx="48"
        cy="48"
        r="38"
        stroke="#B5892E"
        strokeWidth="1.4"
        strokeDasharray="3 2.5"
      />
      <circle cx="48" cy="48" r="30" fill="#14532D" fillOpacity="0.06" stroke="#14532D" strokeWidth="1" />
      {/* Mini growth bars & upward arrow echoing official CuanKit identity */}
      <rect x="33" y="50" width="5" height="10" rx="1" fill="#15803D" />
      <rect x="41" y="44" width="5" height="16" rx="1" fill="#14532D" />
      <rect x="49" y="38" width="5" height="22" rx="1" fill="#14532D" />
      <path
        d="M32 43L43 33L49 38L62 26M62 26H54M62 26V34"
        stroke="#B5892E"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="48" r="1.6" fill="#B5892E" />
      <circle cx="75" cy="48" r="1.6" fill="#B5892E" />
    </svg>
  );
}

function CertificateSheet({
  cert,
  tanggalTerbit,
  qrDataUrl,
  mode,
}: {
  cert: AcademyCertificate;
  tanggalTerbit: string;
  qrDataUrl: string;
  mode: "responsive" | "a4-fixed";
}) {
  const isFixed = mode === "a4-fixed";
  const namaLen = cert.recipientName.trim().length;

  const recipientSizeClass = isFixed
    ? namaLen > 42
      ? "text-[26px]"
      : namaLen > 28
        ? "text-[33px]"
        : "text-[40px]"
    : namaLen > 42
      ? "text-xl sm:text-2xl lg:text-3xl"
      : namaLen > 28
        ? "text-2xl sm:text-3xl lg:text-[34px]"
        : "text-2xl sm:text-4xl lg:text-[40px]";

  const programJenisLabel =
    cert.programType === "jalur" ? "Jalur Pembelajaran" : "Modul Pembelajaran";

  return (
    <div
      style={isFixed ? { width: "1122px", height: "793px" } : undefined}
      className={
        isFixed
          ? "academy-cert-print-sheet relative flex flex-col justify-between overflow-hidden bg-[#FBF8F0] p-6 text-[#0F172A] antialiased"
          : "relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-[#14532D]/20 bg-[#FBF8F0] p-3 text-[#0F172A] shadow-stamp-lg antialiased sm:p-5 md:aspect-[297/210] md:p-6"
      }
    >
      {/* Lapisan kertas dalam & bingkai arsitektural hijau tua + emas */}
      <div
        className={
          isFixed
            ? "relative flex h-full w-full flex-col justify-between border-[2.5px] border-[#14532D] bg-[#FFFDF8] px-14 py-9"
            : "relative flex h-full w-full flex-col justify-between border-2 border-[#14532D] bg-[#FFFDF8] px-5 py-6 sm:px-9 sm:py-8 md:px-12 md:py-8"
        }
      >
        {/* Garis emas dalam & garis tipis hijau */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[7px] border-[1.25px] border-[#C9A24D]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[12px] border border-[#14532D]/20"
        />

        {/* Pita aksen hijau tua halus di sisi atas & bawah */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[12px] top-[12px] h-1 bg-[#14532D]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[12px] bottom-[12px] h-1 bg-[#14532D]"
        />

        {/* Ornamen sudut geometris */}
        <CornerFiligree position="top-left" />
        <CornerFiligree position="top-right" />
        <CornerFiligree position="bottom-left" />
        <CornerFiligree position="bottom-right" />

        {/* Pola watermark geometris halus */}
        <GeometricWatermark />

        {/* BAGIAN ATAS: Logo resmi CuanKit, CUANKIT ACADEMY, Judul kecil */}
        <header className="relative z-10 flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center justify-center rounded-lg border border-[#C9A24D]/70 bg-white px-2.5 py-1.5 shadow-stamp">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-mark.png"
                alt="Logo resmi CuanKit"
                loading="eager"
                decoding="sync"
                className={isFixed ? "h-8 w-auto object-contain" : "h-7 w-auto object-contain sm:h-8"}
              />
            </div>

            <div className="text-left">
              <p
                className={
                  isFixed
                    ? "font-body text-[15px] font-bold tracking-[0.22em] text-[#14532D]"
                    : "font-body text-xs font-bold tracking-[0.2em] text-[#14532D] sm:text-sm"
                }
              >
                CUANKIT ACADEMY
              </p>
              <p className="font-body text-[11px] font-medium text-[#475569]">
                Belajar Usaha, Selangkah Lebih Maju.
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex w-full max-w-xl items-center gap-3">
            <div className="h-[1px] flex-1 bg-[#C9A24D]/70" />
            <p
              className={
                isFixed
                  ? "whitespace-nowrap font-body text-[11px] font-semibold tracking-[0.26em] text-[#8B6512]"
                  : "font-body text-[10px] font-semibold tracking-[0.2em] text-[#8B6512] sm:whitespace-nowrap sm:text-[11px] sm:tracking-[0.24em]"
              }
            >
              SERTIFIKAT PENYELESAIAN PEMBELAJARAN
            </p>
            <div className="h-[1px] flex-1 bg-[#C9A24D]/70" />
          </div>
        </header>

        {/* BAGIAN TENGAH: Judul utama, Diberikan kepada, Nama besar, Apresiasi, Jalur Pembelajaran */}
        <div
          className={
            isFixed
              ? "relative z-10 my-auto flex flex-col items-center py-3 text-center"
              : "relative z-10 my-auto flex flex-col items-center py-6 text-center md:py-3"
          }
        >
          <h1
            className={
              isFixed
                ? "font-serif text-[42px] font-bold leading-none tracking-[0.16em] text-[#14532D]"
                : "font-serif text-3xl font-bold leading-none tracking-[0.14em] text-[#14532D] sm:text-4xl md:text-[40px]"
            }
          >
            SERTIFIKAT
          </h1>

          <p
            className={
              isFixed
                ? "mt-3 font-serif text-[16px] italic text-[#475569]"
                : "mt-2.5 font-serif text-sm italic text-[#475569] sm:text-base"
            }
          >
            Diberikan kepada
          </p>

          <div className="mt-2 w-full max-w-2xl px-2">
            <p
              className={`font-serif font-bold leading-tight tracking-tight text-[#0F172A] ${recipientSizeClass}`}
            >
              {cert.recipientName}
            </p>
            <div className="mx-auto mt-2.5 flex max-w-md items-center gap-2">
              <div className="h-[1px] flex-1 bg-[#14532D]/35" />
              <div className="h-1.5 w-1.5 rotate-45 bg-[#B5892E]" />
              <div className="h-[1px] flex-1 bg-[#14532D]/35" />
            </div>
          </div>

          <p
            className={
              isFixed
                ? "mt-3.5 max-w-2xl font-body text-[14px] leading-relaxed text-[#334155]"
                : "mt-3.5 max-w-xl font-body text-xs leading-relaxed text-[#334155] sm:text-sm"
            }
          >
            Atas pencapaian, penyelesaian seluruh materi microlearning, serta
            kelulusan kuis evaluasi pada program pembelajaran:
          </p>

          <p
            className={
              isFixed
                ? "mt-2 font-serif text-[25px] font-semibold tracking-tight text-[#14532D]"
                : "mt-2 font-serif text-lg font-semibold tracking-tight text-[#14532D] sm:text-2xl"
            }
          >
            {cert.programTitle}
          </p>

          {cert.trackTitle && cert.programType === "modul" && (
            <p className="mt-0.5 font-body text-xs font-medium text-[#8B6512]">
              Jalur {cert.trackTitle}
            </p>
          )}

          {cert.isRevoked && (
            <div className="mt-3 border border-[#DC2626] bg-[#FEF2F2] px-4 py-1.5 font-body text-xs font-bold tracking-wide text-[#B91C1C]">
              STATUS: DICABUT — Sertifikat ini tidak lagi berlaku untuk verifikasi.
            </div>
          )}
        </div>

        {/* BAGIAN BAWAH: Tanggal, Nomor Unik, Nama Program, Penerbit & QR Verifikasi */}
        <footer className="relative z-10 border-t border-[#C9A24D]/65 pt-4">
          <div
            className={
              isFixed
                ? "grid grid-cols-12 items-end gap-4"
                : "grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end md:gap-4"
            }
          >
            {/* Kiri: Tanggal, Nomor Sertifikat, Nama Program */}
            <div
              className={
                isFixed
                  ? "col-span-5 space-y-1.5 text-left"
                  : "space-y-1.5 text-left md:col-span-5"
              }
            >
              <div>
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                  Tanggal Penyelesaian
                </p>
                <p className="font-body text-xs font-semibold text-[#0F172A] sm:text-[13px]">
                  {tanggalTerbit}
                </p>
              </div>

              <div className="pt-0.5">
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                  Nomor Sertifikat
                </p>
                <p className="font-mono text-xs font-bold tracking-wide text-[#14532D] sm:text-[13px]">
                  {cert.certNumber}
                </p>
              </div>

              <div className="pt-0.5">
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                  Program ({programJenisLabel})
                </p>
                <p className="font-body text-xs font-semibold text-[#0F172A]">
                  {cert.programTitle}
                </p>
              </div>
            </div>

            {/* Tengah: Segel & Identitas Penerbit Resmi */}
            <div
              className={
                isFixed
                  ? "col-span-4 flex flex-col items-center text-center"
                  : "flex flex-col items-start text-left md:col-span-4 md:items-center md:text-center"
              }
            >
              <OfficialIssuerSeal compact={isFixed} />
              <p className="mt-1.5 font-body text-[10px] font-medium uppercase tracking-[0.14em] text-[#64748B]">
                Diterbitkan secara resmi oleh
              </p>
              <p className="font-serif text-sm font-bold text-[#14532D]">
                CuanKit Academy
              </p>
              <p className="font-body text-[11px] text-[#475569]">
                Platform Pembelajaran UMKM · CuanKit.id
              </p>
            </div>

            {/* Kanan: QR Code Verifikasi Keaslian */}
            <div
              className={
                isFixed
                  ? "col-span-3 flex flex-col items-end text-right"
                  : "flex flex-col items-start text-left md:col-span-3 md:items-end md:text-right"
              }
            >
              <div className="inline-flex flex-col items-center">
                <div className="rounded-lg border border-[#C9A24D] bg-white p-1.5 shadow-stamp">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={`QR verifikasi sertifikat ${cert.certNumber}`}
                      loading="eager"
                      decoding="sync"
                      className={isFixed ? "h-[78px] w-[78px]" : "h-20 w-20 sm:h-[78px] sm:w-[78px]"}
                    />
                  ) : (
                    <div
                      className={
                        isFixed
                          ? "flex h-[78px] w-[78px] items-center justify-center bg-[#F8FAFC] font-mono text-[10px] text-[#64748B]"
                          : "flex h-20 w-20 items-center justify-center bg-[#F8FAFC] font-mono text-[10px] text-[#64748B]"
                      }
                    >
                      QR
                    </div>
                  )}
                </div>
                <p className="mt-1.5 font-body text-[10px] font-semibold text-[#14532D]">
                  Pindai untuk Verifikasi
                </p>
                <p className="font-mono text-[9px] text-[#64748B]">
                  cuankit.id/academy/sertifikat
                </p>
              </div>
            </div>
          </div>

          <p
            className={
              isFixed
                ? "mt-3 border-t border-[#14532D]/10 pt-2 text-center font-body text-[9.5px] leading-snug text-[#64748B]"
                : "mt-3.5 border-t border-[#14532D]/10 pt-2 text-center font-body text-[10px] leading-relaxed text-[#64748B]"
            }
          >
            {cert.disclaimerText}
          </p>
        </footer>
      </div>
    </div>
  );
}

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
  const exportRef = useRef<HTMLDivElement>(null);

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

    QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#14532D",
        light: "#FFFFFF",
      },
    })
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
    if (!exportRef.current || !cert) return;
    setDownloadBusy(true);
    setDownloadError(null);
    try {
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready.catch(() => undefined);
      }
      const imgs = Array.from(exportRef.current.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise<void>((resolve) => {
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            setTimeout(done, 1500);
          });
        })
      );

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#FBF8F0",
        width: 1122,
        height: 793,
        windowWidth: 1122,
        windowHeight: 793,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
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
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-paperDark" />
        <div className="aspect-[297/210] w-full animate-pulse rounded-2xl bg-paperDark" />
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
    <div className="mx-auto max-w-5xl space-y-5 print:m-0 print:max-w-none print:space-y-0">
      {/* Aturan cetak khusus halaman sertifikat: A4 Landscape bebas margin web */}
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #FBF8F0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .academy-cert-print-sheet {
            width: 297mm !important;
            height: 210mm !important;
            box-shadow: none !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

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
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/15 bg-surface px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{copied ? "Tautan Disalin ✓" : "Salin Tautan Verifikasi"}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/15 bg-surface px-3.5 py-2 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak A4</span>
          </button>

          <button
            type="button"
            disabled={downloadBusy}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloadBusy ? "Menyiapkan PDF..." : "Unduh PDF"}</span>
          </button>
        </div>
      </div>

      {downloadError && (
        <p
          role="alert"
          className="rounded-xl border border-ledger/20 bg-ledger/5 px-4 py-2.5 font-body text-xs text-ledger print:hidden"
        >
          {downloadError}
        </p>
      )}

      {/* Status Verifikasi Publik */}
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
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Status Sertifikat: Dicabut oleh Admin CuanKit Academy</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
              <span>Status Sertifikat: Terverifikasi Sah di CuanKit Academy</span>
            </>
          )}
        </div>
        <span className="font-mono text-xs font-bold">{cert.certNumber}</span>
      </div>

      {/* Tampilan Sertifikat Responsif (Desktop A4 Landscape & Mobile Ramah Layar HP) */}
      <div className="print:hidden">
        <CertificateSheet
          cert={cert}
          tanggalTerbit={tanggalTerbit}
          qrDataUrl={qrDataUrl}
          mode="responsive"
        />
      </div>

      {/* Kanvas A4 Landscape Presisi (1122x793 / 297x210mm) untuk Unduh PDF & Cetak Browser */}
      <div
        ref={exportRef}
        className="pointer-events-none fixed left-[-12000px] top-0 z-[-1] select-none print:pointer-events-auto print:static print:left-auto print:top-auto print:z-auto print:m-0 print:block print:p-0"
      >
        <CertificateSheet
          cert={cert}
          tanggalTerbit={tanggalTerbit}
          qrDataUrl={qrDataUrl}
          mode="a4-fixed"
        />
      </div>
    </div>
  );
}
