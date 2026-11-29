import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BerandaDashboard from "@/components/BerandaDashboard";

export const metadata: Metadata = {
  title: { absolute: "CuanKit — Tools Cerdas, Usaha Makin Cuan" },
  description:
    "Platform digital UMKM: buku kas harian, nota penjualan, stok barang, utang piutang, kalkulator HPP, dan asisten analisis usaha.",
  keywords: [
    "aplikasi UMKM",
    "buku kas harian",
    "kalkulator HPP",
    "generator nota",
    "manajemen stok",
    "analisis usaha",
  ],
  alternates: { canonical: "https://www.cuankit.id" },
  openGraph: {
    title: "CuanKit — Tools Cerdas, Usaha Makin Cuan",
    description:
      "Kelola keuangan, stok, nota penjualan, HPP, dan analisis usaha UMKM dalam satu aplikasi praktis.",
    url: "https://www.cuankit.id",
    siteName: "CuanKit",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CuanKit — Tools Cerdas, Usaha Makin Cuan",
    description:
      "Kelola keuangan, stok, nota penjualan, HPP, dan analisis usaha UMKM dalam satu aplikasi.",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CuanKit",
  url: "https://www.cuankit.id",
  description:
    "Platform digital UMKM untuk mengelola keuangan, stok, nota penjualan, HPP, dan analisis usaha.",
  inLanguage: "id-ID",
};

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "CuanKit",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://www.cuankit.id",
  offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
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
