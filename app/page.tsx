import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BerandaDashboard from "@/components/BerandaDashboard";

export const metadata: Metadata = {
  title: {
    absolute:
      "CuanKit — Kalkulator HPP, Pembukuan UMKM & Pengukur Keuntungan Usaha",
  },
  description:
    "Platform digital UMKM untuk menghitung HPP, menentukan harga jual dan BEP, memantau keuntungan usaha, mencatat pembukuan UMKM harian, dan membuat nota penjualan.",
  keywords: [
    "kalkulator HPP",
    "harga jual",
    "BEP",
    "keuntungan usaha",
    "pembukuan UMKM",
    "aplikasi UMKM",
    "buku kas harian",
    "generator nota",
  ],
  alternates: { canonical: "https://www.cuankit.id" },
  openGraph: {
    title: "CuanKit — Tools Cerdas, Usaha Makin Cuan",
    description:
      "Kalkulator HPP, penentu harga jual, BEP, pembukuan UMKM harian, nota penjualan, dan analisis keuntungan usaha dalam satu aplikasi praktis.",
    url: "https://www.cuankit.id",
    siteName: "CuanKit",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CuanKit — Tools Cerdas, Usaha Makin Cuan",
    description:
      "Hitung HPP, harga jual, BEP, keuntungan usaha, dan pembukuan UMKM harian secara praktis.",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CuanKit",
  url: "https://www.cuankit.id",
  description:
    "Platform digital UMKM untuk kalkulator HPP, penentuan harga jual, BEP, keuntungan usaha, dan pembukuan UMKM harian.",
  inLanguage: "id-ID",
};

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "CuanKit",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://www.cuankit.id",
  offers: [
    { "@type": "Offer", name: "Gratis", price: "0", priceCurrency: "IDR" },
    { "@type": "Offer", name: "CuanKit Pro Bulanan", price: "19900", priceCurrency: "IDR" },
  ],
};

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <Header />
      <BerandaDashboard />
      <Footer />
    </main>
  );
}
