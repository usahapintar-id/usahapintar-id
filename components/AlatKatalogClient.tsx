"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Boxes,
  Briefcase,
  Building2,
  Calculator,
  CalendarRange,
  Compass,
  FileSpreadsheet,
  HandCoins,
  Landmark,
  LayoutGrid,
  LineChart,
  Package,
  Receipt,
  Scale,
  Search,
  SlidersHorizontal,
  Store,
  Target,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type AlatIconKey =
  | "wallet"
  | "receipt"
  | "barChart"
  | "boxes"
  | "handCoins"
  | "store"
  | "fileSpreadsheet"
  | "calculator"
  | "sliders"
  | "scale"
  | "target"
  | "landmark"
  | "users"
  | "compass"
  | "lineChart"
  | "layoutGrid"
  | "calendarRange"
  | "briefcase"
  | "bookOpen"
  | "building2"
  | "package";

const ICON_MAP: Record<AlatIconKey, LucideIcon> = {
  wallet: Wallet,
  receipt: Receipt,
  barChart: BarChart3,
  boxes: Boxes,
  handCoins: HandCoins,
  store: Store,
  fileSpreadsheet: FileSpreadsheet,
  calculator: Calculator,
  sliders: SlidersHorizontal,
  scale: Scale,
  target: Target,
  landmark: Landmark,
  users: Users,
  compass: Compass,
  lineChart: LineChart,
  layoutGrid: LayoutGrid,
  calendarRange: CalendarRange,
  briefcase: Briefcase,
  bookOpen: BookOpen,
  building2: Building2,
  package: Package,
};

export type AlatKatalogItem = {
  href: string;
  nama: string;
  ringkas: string;
  icon: AlatIconKey;
  tier?: "gratis" | "pro";
};

export type KelompokAlatItem = {
  id: string;
  judul: string;
  items: AlatKatalogItem[];
};

export default function AlatKatalogClient({
  kelompok,
}: {
  kelompok: KelompokAlatItem[];
}) {
  const [cari, setCari] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState<string>("semua");

  const kelompokTampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return kelompok
      .filter((k) => kategoriAktif === "semua" || k.id === kategoriAktif)
      .map((k) => ({
        ...k,
        items: k.items.filter(
          (item) =>
            !q ||
            item.nama.toLowerCase().includes(q) ||
            item.ringkas.toLowerCase().includes(q)
        ),
      }))
      .filter((k) => k.items.length > 0);
  }, [kelompok, cari, kategoriAktif]);

  return (
    <div className="space-y-6">
      {/* Pencarian & Filter Kategori */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <label htmlFor="cari-tools" className="sr-only">
            Cari tools bisnis
          </label>
          <input
            id="cari-tools"
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari tools (HPP, kas, nota...)"
            className="h-11 w-full rounded-xl border border-ink/15 bg-surface pl-10 pr-3.5 font-body text-sm text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter kelompok tools"
          className="flex items-center gap-1 overflow-x-auto rounded-xl border border-ink/10 bg-paperDark/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={kategoriAktif === "semua"}
            onClick={() => setKategoriAktif("semua")}
            className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 font-body text-xs font-semibold transition ${
              kategoriAktif === "semua"
                ? "bg-surface text-forest shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            Semua
          </button>
          {kelompok.map((k) => (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={kategoriAktif === k.id}
              onClick={() => setKategoriAktif(k.id)}
              className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 font-body text-xs font-semibold transition ${
                kategoriAktif === k.id
                  ? "bg-surface text-forest shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              {k.judul.split(" & ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Kelompok Tools */}
      {kelompokTampil.length === 0 ? (
        <div className="rounded-2xl border border-ink/10 bg-surface p-8 text-center">
          <p className="font-body text-sm font-medium text-ink">
            Tools &ldquo;{cari}&rdquo; tidak ditemukan.
          </p>
          <button
            type="button"
            onClick={() => {
              setCari("");
              setKategoriAktif("semua");
            }}
            className="mt-3 inline-flex min-h-[40px] items-center rounded-xl border border-ink/15 px-4 font-body text-xs font-semibold text-forest transition hover:border-forest"
          >
            Tampilkan semua tools
          </button>
        </div>
      ) : (
        <div className="space-y-7">
          {kelompokTampil.map((k) => (
            <section key={k.id} aria-label={k.judul}>
              <h2 className="mb-3 font-body text-xs font-semibold uppercase tracking-wider text-muted">
                {k.judul}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {k.items.map((a) => {
                  const Icon = ICON_MAP[a.icon];
                  return (
                    <Link
                      key={a.href}
                      href={a.href}
                      className="group flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-card transition hover:border-forest/40 hover:bg-forest-soft/20 active:scale-[0.99]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest transition group-hover:bg-forest group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-body text-sm font-semibold text-ink">
                              {a.nama}
                            </p>
                            {a.tier && (
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                  a.tier === "pro"
                                    ? "bg-forest-dark/10 text-forest-dark"
                                    : "bg-forest-soft text-forest"
                                }`}
                              >
                                {a.tier === "pro" ? "Pro" : "Gratis"}
                              </span>
                            )}
                          </div>
                          <p className="truncate font-body text-xs text-muted">
                            {a.ringkas}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted/60 transition group-hover:translate-x-0.5 group-hover:text-forest" />
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
