import Link from "next/link";
import { mailtoKontak } from "@/lib/situs";

export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-surface px-4 pb-24 pt-6 sm:px-6 lg:pb-8 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-body text-xs font-semibold text-ink">
            CuanKit — Tools Cerdas, Usaha Makin Cuan
          </p>
          <p className="mt-0.5 font-body text-[11px] text-muted">
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            CuanKit.id
          </p>
        </div>

        <nav
          aria-label="Tautan footer"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 font-body text-xs font-medium text-muted"
        >
          <Link href="/produk-digital" className="transition hover:text-forest">
            Produk Digital
          </Link>
          <Link href="/paket" className="transition hover:text-forest">
            Paket Pro
          </Link>
          <Link href="/artikel" className="transition hover:text-forest">
            Edukasi
          </Link>
          <Link href="/alat" className="transition hover:text-forest">
            Semua Tools
          </Link>
          <Link href="/bantuan" className="transition hover:text-forest">
            Bantuan
          </Link>
          <Link href="/tentang" className="transition hover:text-forest">
            Tentang
          </Link>
          <Link href="/privasi" className="transition hover:text-forest">
            Privasi
          </Link>
          <a
            href={mailtoKontak("Halo CuanKit")}
            className="transition hover:text-forest"
          >
            Kontak
          </a>
        </nav>
      </div>
    </footer>
  );
}
