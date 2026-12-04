import type { Metadata } from "next";
import { denganOG } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TargetCuan from "@/components/TargetCuan";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/target-cuan" },
  title: "Kalkulator Target Keuntungan Usaha & Penjualan",
  description:
    "Hitung target unit penjualan harian dan bulanan dari HPP, harga jual, dan biaya tetap untuk mencapai keuntungan usaha yang diinginkan.",
  keywords: ["keuntungan usaha", "target omzet", "harga jual", "kalkulator HPP"],
});
export default function Page() { return <main><Header /><TargetCuan /><Footer /></main>; }
