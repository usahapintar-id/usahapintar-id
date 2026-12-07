"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  Calculator,
  Compass,
  FileSpreadsheet,
  GraduationCap,
  HandCoins,
  Home,
  LayoutGrid,
  Package,
  Receipt,
  Store,
  User,
  Wallet,
} from "lucide-react";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";

const navUtama = [
  { href: "/", label: "Beranda", icon: Home, match: (p: string) => p === "/" },
  {
    href: "/alat",
    label: "Tools",
    icon: LayoutGrid,
    match: (p: string) => p.startsWith("/alat"),
  },
  {
    href: "/academy",
    label: "Academy",
    icon: GraduationCap,
    match: (p: string) => p.startsWith("/academy") || p.startsWith("/admin/academy"),
  },
  {
    href: "/laporan",
    label: "Laporan",
    icon: BarChart3,
    match: (p: string) => p.startsWith("/laporan"),
  },
  {
    href: "/paket",
    label: "Profil",
    icon: User,
    match: (p: string) =>
      p.startsWith("/paket") || p === "/profil" || p.startsWith("/profil/"),
  },
];

const fiturUtama = [
  { href: "/kalkulator-hpp#kalkulator", label: "Hitung HPP", icon: Calculator },
  { href: "/buku-kas", label: "Buku Kas", icon: Wallet },
  { href: "/generator-nota", label: "Buat Nota", icon: Receipt },
  { href: "/analisis-usaha", label: "Analisis Usaha", icon: Compass },
];

const menuTambahan = [
  { href: "/profil-usaha", label: "Profil Usaha", icon: Building2 },
  { href: "/produk", label: "Data Produk", icon: Package },
  { href: "/stok", label: "Stok Barang", icon: Boxes },
  { href: "/utang-piutang", label: "Utang Piutang", icon: HandCoins },
  { href: "/katalog", label: "Katalog Digital", icon: Store },
  { href: "/produk-digital", label: "Produk Digital", icon: FileSpreadsheet },
];

export default function AppSidebar() {
  const pathname = usePathname() || "/";

  return (
    <aside
      aria-label="Navigasi sidebar"
      className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-ink/10 bg-surface lg:flex print:hidden"
    >
      {/* Brand */}
      <div className="flex h-14 items-center border-b border-ink/10 px-5">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <Image
            src="/logo-mark.png"
            alt="CuanKit"
            width={28}
            height={28}
            className="h-7 w-7 rounded-lg object-contain"
          />
          <span className="font-body text-lg font-bold tracking-tight text-ink">
            Cuan<span className="text-forest">Kit</span>
          </span>
        </Link>
      </div>

      {/* Menu Utama + Tools */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <PemilihUsahaAktif variant="sidebar" />
        <div className="space-y-1">
          {navUtama.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-body text-sm font-medium transition-colors ${
                  active
                    ? "bg-forest-soft font-semibold text-forest-dark"
                    : "text-muted hover:bg-paperDark hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 border-t border-ink/10 pt-4">
          <p className="px-3 font-body text-xs font-semibold text-muted">
            Fitur Utama
          </p>
          <div className="mt-2 space-y-0.5">
            {fiturUtama.map((item) => {
              const baseHref = item.href.split("#")[0];
              const active =
                pathname === baseHref || pathname.startsWith(`${baseHref}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 font-body text-xs font-medium transition-colors ${
                    active
                      ? "bg-forest-soft font-semibold text-forest-dark"
                      : "text-muted hover:bg-paperDark hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-5 border-t border-ink/10 pt-4">
          <p className="px-3 font-body text-xs font-semibold text-muted">
            Menu Tambahan
          </p>
          <div className="mt-2 space-y-0.5">
            {menuTambahan.map((item) => {
              const baseHref = item.href.split("#")[0];
              const active =
                pathname === baseHref || pathname.startsWith(`${baseHref}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 font-body text-xs font-medium transition-colors ${
                    active
                      ? "bg-forest-soft font-semibold text-forest-dark"
                      : "text-muted hover:bg-paperDark hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edukasi di Footer Sidebar */}
      <div className="border-t border-ink/10 p-3">
        <Link
          href="/artikel"
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 font-body text-xs font-medium transition-colors ${
            pathname.startsWith("/artikel")
              ? "bg-forest-soft font-semibold text-forest-dark"
              : "text-muted hover:bg-paperDark hover:text-ink"
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>Edukasi UMKM</span>
        </Link>
      </div>
    </aside>
  );
}
