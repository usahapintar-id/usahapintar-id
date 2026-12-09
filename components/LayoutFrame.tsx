"use client";

import { usePathname } from "next/navigation";
import AppSidebar from "@/components/AppSidebar";
import MobileNav from "@/components/MobileNav";
import PasangAplikasi from "@/components/PasangAplikasi";

export default function LayoutFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const isEtalasePublik = pathname.startsWith("/toko/");

  if (isEtalasePublik) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen lg:pl-64 print:pl-0">
      <AppSidebar />
      <div className="pb-16 lg:pb-0 print:pb-0">{children}</div>
      <MobileNav />
      <PasangAplikasi />
    </div>
  );
}
