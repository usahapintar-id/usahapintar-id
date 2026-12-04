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
    default: "CuanKit — Tools Cerdas, Usaha Makin Cuan",
    template: "%s | CuanKit",
  },
  description:
    "Platform digital UMKM: kalkulator HPP, penentu harga jual, titik impas BEP, hitung keuntungan usaha, pembukuan UMKM harian, dan generator nota.",
  keywords: [
    "kalkulator HPP",
    "harga jual",
    "BEP",
    "keuntungan usaha",
    "pembukuan UMKM",
    "buku kas harian",
    "generator nota",
  ],
  openGraph: {
    title: "CuanKit — Tools Cerdas, Usaha Makin Cuan",
    description:
      "Platform bisnis UMKM untuk hitung HPP, tentukan harga jual, pantau BEP, keuntungan usaha, dan pembukuan UMKM harian.",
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
