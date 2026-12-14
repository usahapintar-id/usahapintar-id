import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BerandaDashboard from "@/components/BerandaDashboard";

export const metadata: Metadata = {
  title: {
    absolute:
      "CuanKit — Platform Belajar dan Mengelola Usaha UMKM",
  },
  description:
    "Platform belajar dan mengelola usaha UMKM melalui CuanKit Academy dan CuanKit Tools: hitung HPP, harga jual, BEP, pembukuan kas, stok, dan nota penjualan.",
  keywords: [
    "kalkulator HPP",
    "harga jual",
    "BEP",
    "keuntungan usaha",
    "pembukuan UMKM",
    "aplikasi UMKM",
    "buku kas harian",
    "generator nota",
    "CuanKit Academy",
  ],
  alternates: { canonical: "https://www.cuankit.id" },
  openGraph: {
    title: "CuanKit — Platform Belajar dan Mengelola Usaha",
    description:
      "Belajar membangun dan mengembangkan usaha di CuanKit Academy serta kelola operasional dan keuangan UMKM lewat CuanKit Tools.",
    url: "https://www.cuankit.id",
    siteName: "CuanKit",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CuanKit — Platform Belajar dan Mengelola Usaha",
    description:
      "Belajar usaha di CuanKit Academy dan kelola HPP, kas, stok, serta nota usaha dengan CuanKit Tools.",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CuanKit",
  url: "https://www.cuankit.id",
  description:
    "Platform belajar dan mengelola usaha UMKM: CuanKit Academy untuk pembelajaran usaha dan CuanKit Tools untuk kalkulator HPP, pembukuan kas, dan nota penjualan.",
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
