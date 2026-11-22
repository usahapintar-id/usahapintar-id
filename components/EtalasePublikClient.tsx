"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Store,
} from "lucide-react";
import { formatRupiah } from "@/lib/hitung";
import {
  buatTautanWhatsAppOrderProduk,
  muatTokoPublikFirestore,
  type CatalogProductRecord,
  type CatalogStoreRecord,
} from "@/lib/katalog";

export default function EtalasePublikClient({ slug }: { slug: string }) {
  const [store, setStore] = useState<CatalogStoreRecord | null>(null);
  const [products, setProducts] = useState<CatalogProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [cari, setCari] = useState("");
  const [keranjang, setKeranjang] = useState<Record<string, number>>({});
  const [namaPembeli, setNamaPembeli] = useState("");

  useEffect(() => {
    let aktif = true;
    setLoading(true);
    muatTokoPublikFirestore(slug)
      .then((res) => {
        if (!aktif) return;
        setStore(res.store);
        setProducts(res.products);
      })
      .catch(() => {
        if (!aktif) return;
        setStore(null);
        setProducts([]);
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [slug]);

  const daftarKategori = useMemo(() => {
    const unik = new Set<string>();
    for (const p of products) {
      if (p.category) unik.add(p.category);
    }
    return ["Semua", ...Array.from(unik)];
  }, [products]);

  const produkTersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return products.filter((p) => {
      if (kategoriAktif !== "Semua" && p.category !== kategoriAktif) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, kategoriAktif, cari]);

  const itemKeranjang = useMemo(() => {
    return products
      .filter((p) => (keranjang[p.id] ?? 0) > 0)
      .map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        unit: p.unit,
        qty: keranjang[p.id] ?? 0,
      }));
  }, [products, keranjang]);

  const totalKeranjang = useMemo(
    () => itemKeranjang.reduce((s, i) => s + i.price * i.qty, 0),
    [itemKeranjang]
  );

  function ubahQty(productId: string, delta: number) {
    setKeranjang((prev) => {
      const next = Math.max(0, (prev[productId] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
        <div className="h-32 animate-pulse rounded-2xl bg-paperDark" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-56 animate-pulse rounded-2xl bg-paperDark" />
          <div className="h-56 animate-pulse rounded-2xl bg-paperDark" />
          <div className="h-56 animate-pulse rounded-2xl bg-paperDark" />
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-paperDark text-muted">
          <Store className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
          Katalog Toko Tidak Ditemukan
        </h1>
        <p className="mt-2 font-body text-sm text-muted">
          Tautan katalog ini mungkin belum dipublikasikan oleh pemilik toko atau alamat URL salah.
        </p>
        <Link
          href="/katalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 font-body text-sm font-semibold text-white transition hover:bg-forest-light"
        >
          Buat Katalog Toko di CuanKit
        </Link>
      </div>
    );
  }

  const tautanOrderKeranjang = buatTautanWhatsAppOrderProduk(
    store,
    itemKeranjang,
    namaPembeli
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10">
      {/* Header Profil Toko */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-5 sm:p-7 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-ink/10 bg-paper">
              {store.logoData ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={store.logoData}
                  alt={store.storeName}
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <Store className="h-7 w-7 text-forest" />
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                {store.storeName}
              </h1>
              {store.tagline && (
                <p className="mt-0.5 font-body text-sm text-muted">
                  {store.tagline}
                </p>
              )}
              {store.address && (
                <p className="mt-1 inline-flex items-center gap-1 font-body text-xs text-muted">
                  <MapPin className="h-3.5 w-3.5 text-forest" />
                  <span>{store.address}</span>
                </p>
              )}
            </div>
          </div>

          <a
            href={`https://wa.me/${store.whatsappNumber.replace(/\D/g, "").replace(/^0/, "62")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 py-2.5 font-body text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat Toko via WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Pencarian & Filter Kategori */}
      <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {daftarKategori.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setKategoriAktif(kat)}
              className={`rounded-xl px-3.5 py-2 font-body text-xs font-semibold transition ${
                kategoriAktif === kat
                  ? "bg-forest text-white shadow-sm"
                  : "border border-ink/10 bg-surface text-muted hover:text-ink"
              }`}
            >
              {kat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <label htmlFor="cari-etalase-publik" className="sr-only">
            Cari produk di toko ini
          </label>
          <input
            id="cari-etalase-publik"
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari menu atau produk..."
            className="w-full rounded-xl border border-ink/15 bg-surface py-2 pl-8 pr-3 font-body text-xs text-ink focus:border-forest focus:outline-none sm:w-56"
          />
        </div>
      </div>

      {/* Daftar Produk */}
      {produkTersaring.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-ink/10 bg-surface py-12 text-center shadow-card">
          <p className="font-body text-sm text-muted">
            {products.length === 0
              ? "Toko ini belum menambahkan produk ke etalase."
              : "Produk yang Anda cari tidak ditemukan."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {produkTersaring.map((prod) => {
            const qty = keranjang[prod.id] ?? 0;
            const waSingle = buatTautanWhatsAppOrderProduk(store, [
              {
                name: prod.name,
                price: prod.price,
                unit: prod.unit,
                qty: 1,
              },
            ]);

            return (
              <div
                key={prod.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-surface shadow-card transition hover:border-forest/30"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-paperDark/40">
                    {prod.imageData ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={prod.imageData}
                        alt={prod.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-forest-soft/60">
                        <span className="font-display text-4xl font-bold text-forest/70">
                          {prod.name.slice(0, 1).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-muted">
                        {prod.category}
                      </span>
                      {!prod.isAvailable && (
                        <span className="font-mono font-semibold text-ledger">
                          Stok Habis
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 font-display text-base font-semibold text-ink">
                      {prod.name}
                    </h2>
                    <p className="mt-1 font-mono text-lg font-bold tabular-nums text-forest">
                      {formatRupiah(prod.price)}
                      <span className="ml-1 font-body text-xs font-normal text-muted">
                        / {prod.unit}
                      </span>
                    </p>
                    {prod.description && (
                      <p className="mt-2 font-body text-xs leading-relaxed text-muted">
                        {prod.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-ink/10 px-4 py-3">
                  {!prod.isAvailable ? (
                    <p className="text-center font-body text-xs font-medium text-muted">
                      Sedang tidak tersedia
                    </p>
                  ) : qty > 0 ? (
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => ubahQty(prod.id, -1)}
                        aria-label={`Kurangi ${prod.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/15 bg-paper text-ink hover:border-forest"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-sm font-bold text-forest">
                        {qty} {prod.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => ubahQty(prod.id, 1)}
                        aria-label={`Tambah ${prod.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-white hover:bg-forest-light"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => ubahQty(prod.id, 1)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Tambah Pesanan</span>
                      </button>
                      <a
                        href={waSingle}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Pesan langsung item ini via WhatsApp"
                        className="inline-flex items-center justify-center rounded-xl border border-forest/30 bg-forest-soft px-3 py-2 font-body text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bar Keranjang Pesanan WhatsApp */}
      {itemKeranjang.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl rounded-2xl border border-forest/30 bg-surface p-4 shadow-xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="font-body text-xs text-muted">
                  {itemKeranjang.reduce((s, i) => s + i.qty, 0)} item dipilih
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-ink">
                  {formatRupiah(totalKeranjang)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="nama-pemesan-katalog" className="sr-only">
                Nama Anda (opsional)
              </label>
              <input
                id="nama-pemesan-katalog"
                type="text"
                maxLength={60}
                value={namaPembeli}
                onChange={(e) => setNamaPembeli(e.target.value)}
                placeholder="Nama Anda (opsional)"
                className="rounded-xl border border-ink/15 bg-paper px-3 py-2 font-body text-xs text-ink focus:border-forest focus:outline-none"
              />
              <a
                href={tautanOrderKeranjang}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 font-body text-xs font-semibold text-white transition hover:bg-forest-light"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Pesan via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 border-t border-ink/10 pt-5 text-center font-body text-xs text-muted">
        Etalase digital oleh{" "}
        <Link href="/katalog" className="font-semibold text-forest underline">
          CuanKit.id
        </Link>
      </div>
    </div>
  );
}
