import type { Metadata, Viewport } from "next";
const Analytics = () => null;
import "./globals.css";
import { FirebaseProvider } from "@/components/FirebaseProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import LayoutFrame from "@/components/LayoutFrame";

export const viewport: Viewport = {
  themeColor: "#F8FAFC",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.cuankit.id"),
  icons: { icon: "/favicon.png" },
  appleWebApp: { capable: true, title: "CuanKit", statusBarStyle: "default" },
  title: {
    default: "CuanKit — Platform Belajar dan Mengelola Usaha",
    template: "%s | CuanKit",
  },
  description:
    "Platform belajar dan mengelola usaha UMKM: CuanKit Academy untuk belajar usaha serta CuanKit Tools untuk hitung HPP, harga jual, BEP, pembukuan kas, dan nota penjualan.",
  keywords: [
    "kalkulator HPP",
    "harga jual",
    "BEP",
    "keuntungan usaha",
    "pembukuan UMKM",
    "buku kas harian",
    "generator nota",
    "CuanKit Academy",
  ],
  openGraph: {
    title: "CuanKit — Platform Belajar dan Mengelola Usaha",
    description:
      "CuanKit Academy untuk belajar membangun dan mengembangkan usaha, serta CuanKit Tools untuk menghitung HPP, harga jual, pembukuan kas, dan nota usaha.",
    siteName: "CuanKit",
    locale: "id_ID",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="font-body min-h-screen bg-paper text-ink antialiased selection:bg-forest selection:text-white">
        <FirebaseProvider>
          <ErrorBoundary>
            <LayoutFrame>{children}</LayoutFrame>
          </ErrorBoundary>
        </FirebaseProvider>
        <Analytics />
      </body>
    </html>
  );
}
