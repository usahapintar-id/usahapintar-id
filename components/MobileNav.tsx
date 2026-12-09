"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Boxes,
  Briefcase,
  Building2,
  Calculator,
  Compass,
  FileSpreadsheet,
  GraduationCap,
  HandCoins,
  HelpCircle,
  Home,
  LayoutGrid,
  LineChart,
  Menu,
  Package,
  Receipt,
  Scale,
  SlidersHorizontal,
  Store,
  Target,
  User,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import PemilihUsahaAktif from "@/components/PemilihUsahaAktif";
import {
  KELOMPOK_NAVIGASI_CUANKIT,
  type NavigasiIconKey,
} from "@/lib/dashboard";

const ICON_MAP: Record<NavigasiIconKey, LucideIcon> = {
  home: Home,
  building: Building2,
  user: User,
  receipt: Receipt,
  store: Store,
  handCoins: HandCoins,
  wallet: Wallet,
  calculator: Calculator,
  scale: Scale,
  target: Target,
  lineChart: LineChart,
  package: Package,
  boxes: Boxes,
  sliders: SlidersHorizontal,
  barChart: BarChart3,
  briefcase: Briefcase,
  graduationCap: GraduationCap,
  compass: Compass,
  bookOpen: BookOpen,
  fileSpreadsheet: FileSpreadsheet,
  layoutGrid: LayoutGrid,
  helpCircle: HelpCircle,
};

const mobileTabs = [
  { href: "/", label: "Beranda", icon: Home, match: (p: string) => p === "/" },
  {
    href: "/buku-kas",
    label: "Buku Kas",
    icon: Wallet,
    match: (p: string) => p.startsWith("/buku-kas"),
  },
  {
    href: "/laporan",
    label: "Laporan",
    icon: BarChart3,
    match: (p: string) => p.startsWith("/laporan"),
  },
  {
    href: "/academy",
    label: "Belajar",
    icon: GraduationCap,
    match: (p: string) =>
      p.startsWith("/academy") || p.startsWith("/admin/academy"),
  },
];

export default function MobileNav() {
  const pathname = usePathname() || "/";
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-ink/45 backdrop-blur-sm lg:hidden print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi usaha"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 cursor-default"
          />

          <div className="max-h-[84vh] overflow-y-auto rounded-t-3xl border-t border-ink/10 bg-surface px-4 pb-8 pt-3 shadow-stamp-lg">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-ink/15" />

            <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
              <div>
                <p className="font-display text-base font-bold text-ink">
                  Menu Usaha CuanKit
                </p>
                <p className="font-body text-xs text-muted">
                  Pilih fitur sesuai kebutuhan usaha Anda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-ink/10 bg-paper text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <PemilihUsahaAktif variant="sidebar" />

            <div className="space-y-5">
              {KELOMPOK_NAVIGASI_CUANKIT.map((group) => (
                <section key={group.id} aria-label={group.judul}>
                  <p className="mb-2 px-1 font-body text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {group.judul}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {group.items.map((item) => {
                      const baseHref = item.href.split("#")[0];
                      const active =
                        baseHref === "/"
                          ? pathname === "/"
                          : pathname === baseHref ||
                            pathname.startsWith(`${baseHref}/`);
                      const Icon = ICON_MAP[item.icon];
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 font-body text-sm transition ${
                            active
                              ? "border-forest/30 bg-forest-soft font-semibold text-forest-dark"
                              : "border-ink/10 bg-paper font-medium text-ink hover:border-forest/30"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? "text-forest" : "text-muted"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.tier === "pro" && (
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-muted">
                              Pro
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Navigasi utama smartphone"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-surface/95 backdrop-blur-md lg:hidden print:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="mx-auto grid h-14 max-w-md grid-cols-5 items-center px-1.5">
          {mobileTabs.map((tab) => {
            const active = tab.match(pathname);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] transition-colors ${
                  active
                    ? "font-semibold text-forest"
                    : "font-medium text-muted hover:text-ink"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${active ? "text-forest" : "text-muted"}`}
                  strokeWidth={active ? 2.25 : 1.75}
                />
                <span className="truncate whitespace-nowrap px-1">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-label="Buka semua menu aktivitas"
            className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] transition-colors ${
              drawerOpen
                ? "font-semibold text-forest"
                : "font-medium text-muted hover:text-ink"
            }`}
          >
            <Menu
              className={`h-5 w-5 ${drawerOpen ? "text-forest" : "text-muted"}`}
              strokeWidth={drawerOpen ? 2.25 : 1.75}
            />
            <span className="truncate whitespace-nowrap px-1">Menu</span>
          </button>
        </div>
      </nav>
    </>
  );
}
