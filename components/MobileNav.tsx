"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, GraduationCap, Home, LayoutGrid, User } from "lucide-react";

const mobileTabs = [
  { href: "/", label: "Beranda", icon: Home, match: (p: string) => p === "/" },
  {
    href: "/alat",
    label: "Tools",
    icon: LayoutGrid,
    match: (p: string) =>
      p !== "/" &&
      !p.startsWith("/academy") &&
      !p.startsWith("/admin") &&
      !p.startsWith("/laporan") &&
      !p.startsWith("/paket") &&
      p !== "/profil" &&
      !p.startsWith("/profil/") &&
      !p.startsWith("/artikel") &&
      !p.startsWith("/tentang") &&
      !p.startsWith("/privasi"),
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

export default function MobileNav() {
  const pathname = usePathname() || "/";

  return (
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
      </div>
    </nav>
  );
}
