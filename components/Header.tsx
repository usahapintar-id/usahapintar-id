"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { User } from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import NotificationBell from "@/components/NotificationBell";
import UserAvatar from "@/components/UserAvatar";

const JUDUL_HALAMAN: Array<{ prefix: string; title: string }> = [
  { prefix: "/academy", title: "CuanKit Academy" },
  { prefix: "/admin/academy", title: "Admin Academy" },
  { prefix: "/alat", title: "Semua Tools" },
  { prefix: "/laporan", title: "Laporan Usaha" },
  { prefix: "/profil-usaha", title: "Profil Usaha" },
  { prefix: "/produk", title: "Data Produk" },
  { prefix: "/paket", title: "Profil & Paket" },
  { prefix: "/profil", title: "Profil & Paket" },
  { prefix: "/bantuan", title: "Bantuan & Panduan" },
  { prefix: "/buku-kas", title: "Buku Kas Harian" },
  { prefix: "/generator-nota", title: "Buat Nota" },
  { prefix: "/stok", title: "Stok Barang" },
  { prefix: "/utang-piutang", title: "Utang & Piutang" },
  { prefix: "/kalkulator-hpp", title: "Kalkulator HPP" },
  { prefix: "/skala-produksi", title: "Kalkulator Produksi" },
  { prefix: "/analisis-usaha", title: "Analisis Usaha" },
  { prefix: "/katalog", title: "Katalog Digital" },
  { prefix: "/produk-digital", title: "Produk Digital" },
  { prefix: "/simulasi", title: "Simulasi Usaha" },
  { prefix: "/kalkulator-bep", title: "Kalkulator BEP" },
  { prefix: "/target-cuan", title: "Target Cuan" },
  { prefix: "/kalkulator-pinjaman", title: "Simulasi Pinjaman" },
  { prefix: "/kalkulator-gaji", title: "Kalkulator Gaji" },
  { prefix: "/template-usaha", title: "Template Usaha" },
  { prefix: "/peta-musiman", title: "Peta Musiman" },
  { prefix: "/usaha-saya", title: "Usaha Saya" },
  { prefix: "/artikel", title: "Edukasi UMKM" },
  { prefix: "/tentang", title: "Tentang CuanKit" },
  { prefix: "/privasi", title: "Kebijakan Privasi" },
];

export default function Header() {
  const pathname = usePathname() || "/";
  const { user, profile, activeBusiness, effectivePlan } = useFirebaseAuth();

  const currentTitle =
    pathname === "/"
      ? "Beranda"
      : JUDUL_HALAMAN.find((j) => pathname.startsWith(j.prefix))?.title ||
        "CuanKit";

  const namaProfil =
    activeBusiness?.name ||
    profile?.businessName ||
    profile?.displayName ||
    user?.displayName ||
    "Profil";

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-surface/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Kiri: Logo CuanKit di mobile/tablet, judul halaman di desktop */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap lg:hidden"
          >
            <Image
              src="/logo-mark.png"
              alt="CuanKit"
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg object-contain"
            />
            <span className="font-body text-base font-bold tracking-tight text-ink">
              Cuan<span className="text-forest">Kit</span>
            </span>
          </Link>

          <p className="hidden truncate font-body text-sm font-semibold text-ink lg:block">
            {currentTitle}
          </p>
        </div>

        {/* Kanan: Bantuan + Notifikasi nyata + Profil pengguna */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/bantuan"
            aria-label="Bantuan dan panduan"
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/10 bg-surface px-2.5 font-body text-xs font-semibold text-ink transition hover:border-forest/30 hover:text-forest sm:px-3"
          >
            <span>Bantuan</span>
          </Link>

          <NotificationBell />

          <Link
            href="/paket"
            aria-label="Profil pengguna"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-ink/10 bg-surface px-3 font-body text-xs font-semibold text-ink transition hover:border-forest/30 hover:text-forest"
          >
            {user ? (
              <>
                <UserAvatar
                  photoURL={profile?.photoURL || user.photoURL}
                  nama={namaProfil}
                  size="xs"
                />
                <span className="hidden max-w-[110px] truncate sm:inline">
                  {namaProfil}
                </span>
                <span className="hidden font-mono text-[11px] font-semibold text-forest md:inline">
                  {effectivePlan === "premium" ? "Pro" : "Gratis"}
                </span>
              </>
            ) : (
              <>
                <User className="h-4 w-4 shrink-0 text-muted" />
                <span className="hidden sm:inline">Profil</span>
              </>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
