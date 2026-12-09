"use client";

import Link from "next/link";
import Image from "next/image";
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
  Package,
  Receipt,
  Scale,
  SlidersHorizontal,
  Store,
  Target,
  User,
  Wallet,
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

function cocokRute(pathname: string, href: string): boolean {
  const baseHref = href.split("#")[0];
  if (baseHref === "/") return pathname === "/";
  if (baseHref === "/paket") {
    return (
      pathname.startsWith("/paket") ||
      pathname === "/profil" ||
      pathname.startsWith("/profil/")
    );
  }
  if (baseHref === "/academy") {
    return (
      pathname.startsWith("/academy") ||
      pathname.startsWith("/admin/academy")
    );
  }
  return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
}

export default function AppSidebar() {
  const pathname = usePathname() || "/";

  return (
    <aside
      aria-label="Navigasi sidebar"
      className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-ink/10 bg-surface lg:flex print:hidden"
    >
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

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <PemilihUsahaAktif variant="sidebar" />

        <nav aria-label="Menu aktivitas usaha" className="space-y-5">
          {KELOMPOK_NAVIGASI_CUANKIT.map((group) => (
            <div key={group.id}>
              <p className="px-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted">
                {group.judul}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const active = cocokRute(pathname, item.href);
                  const Icon = ICON_MAP[item.icon];
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex min-h-[38px] items-center justify-between gap-2 rounded-xl px-3 py-2 font-body text-[13px] transition-colors ${
                        active
                          ? "bg-forest-soft font-semibold text-forest-dark"
                          : "font-medium text-ink/80 hover:bg-paperDark hover:text-ink"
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
                        <span
                          className={`shrink-0 font-mono text-[10px] font-semibold ${
                            active ? "text-forest-dark" : "text-muted"
                          }`}
                        >
                          Pro
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
