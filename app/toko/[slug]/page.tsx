import type { Metadata } from "next";
import EtalasePublikClient from "@/components/EtalasePublikClient";
import { denganOG } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const cleanSlug = decodeURIComponent(params.slug || "toko");
  return denganOG({
    alternates: { canonical: `/toko/${cleanSlug}` },
    title: `Katalog Produk — ${cleanSlug}`,
    description:
      "Lihat daftar produk, harga terbaru, dan pesan langsung melalui WhatsApp.",
  });
}

export default function TokoPublikPage({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <main className="min-h-screen bg-paper">
      <EtalasePublikClient slug={params.slug} />
    </main>
  );
}
