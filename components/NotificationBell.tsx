"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { collection, limit, onSnapshot, query, where } from "firebase/firestore";
import { Bell, Boxes, CheckCircle2, Crown, HandCoins } from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { formatRupiah } from "@/lib/hitung";
import { type InventoryItemRecord } from "@/lib/stok";
import { type DebtRecord } from "@/lib/utangPiutang";

interface ItemNotifikasi {
  id: string;
  judul: string;
  detail: string;
  href: string;
  tipe: "stok" | "utang" | "pro";
}

export default function NotificationBell() {
  const { user, activeBusiness, effectivePlan, authReady, profileLoading } =
    useFirebaseAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [stokCloud, setStokCloud] = useState<InventoryItemRecord[]>([]);
  const [debtCloud, setDebtCloud] = useState<DebtRecord[]>([]);

  const isProActive = Boolean(
    authReady &&
      !profileLoading &&
      user &&
      user.emailVerified &&
      effectivePlan === "premium"
  );

  useEffect(() => {
    if (!isProActive || !user || !activeBusiness?.id) {
      setStokCloud([]);
      setDebtCloud([]);
      return;
    }

    const activeBizId = activeBusiness.id;
    const unsubStok = onSnapshot(
      query(
        collection(db, "inventory"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(100)
      ),
      (snap) => {
        setStokCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<InventoryItemRecord, "id">),
            }))
            .filter((it) => it.businessId === activeBizId)
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "inventory")
    );

    const unsubDebts = onSnapshot(
      query(
        collection(db, "debts"),
        where("ownerId", "==", user.uid),
        where("businessId", "==", activeBizId),
        limit(100)
      ),
      (snap) => {
        setDebtCloud(
          snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<DebtRecord, "id">),
            }))
            .filter((d) => d.businessId === activeBizId)
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, "debts")
    );

    return () => {
      unsubStok();
      unsubDebts();
    };
  }, [isProActive, user, activeBusiness?.id]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const daftar = useMemo<ItemNotifikasi[]>(() => {
    if (!isProActive) return [];
    const items: ItemNotifikasi[] = [];

    const stokMenipis = stokCloud.filter(
      (it) => (Number(it.stock) || 0) <= (Number(it.minStock) || 0)
    );
    if (stokMenipis.length > 0) {
      items.push({
        id: "stok-menipis",
        judul: `${stokMenipis.length} barang stok menipis`,
        detail: stokMenipis
          .slice(0, 2)
          .map((s) => `${s.name} (${s.stock} ${s.unit})`)
          .join(", "),
        href: "/stok",
        tipe: "stok",
      });
    }

    const piutangAktif = debtCloud.filter(
      (d) => d.type === "piutang" && d.status !== "lunas" && d.remainingAmount > 0
    );
    if (piutangAktif.length > 0) {
      const total = piutangAktif.reduce((s, d) => s + d.remainingAmount, 0);
      items.push({
        id: "piutang-aktif",
        judul: `${piutangAktif.length} piutang belum lunas`,
        detail: `Total tagihan ${formatRupiah(total)}`,
        href: "/utang-piutang",
        tipe: "utang",
      });
    }

    const utangAktif = debtCloud.filter(
      (d) => d.type === "utang" && d.status !== "lunas" && d.remainingAmount > 0
    );
    if (utangAktif.length > 0) {
      const total = utangAktif.reduce((s, d) => s + d.remainingAmount, 0);
      items.push({
        id: "utang-aktif",
        judul: `${utangAktif.length} utang usaha aktif`,
        detail: `Sisa kewajiban ${formatRupiah(total)}`,
        href: "/utang-piutang",
        tipe: "utang",
      });
    }

    return items;
  }, [isProActive, stokCloud, debtCloud]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifikasi usaha"
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-surface text-ink transition hover:border-forest/30 hover:text-forest"
      >
        <Bell className="h-4 w-4" />
        {daftar.length > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest-dark px-1 font-mono text-[10px] font-bold text-white">
            {daftar.length}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Daftar notifikasi"
          className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-ink/10 bg-surface p-3 shadow-stamp-lg sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-1 pb-2">
            <div className="min-w-0">
              <p className="font-body text-xs font-semibold text-ink">
                Notifikasi
              </p>
              {isProActive && activeBusiness && (
                <p className="truncate font-mono text-[10px] text-forest">
                  {activeBusiness.name}
                </p>
              )}
            </div>
            <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">
              {daftar.length} info
            </span>
          </div>

          {!isProActive ? (
            <div className="space-y-2.5 p-2">
              <div className="flex items-start gap-2.5 text-xs text-muted">
                <Crown className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <span>
                  Pengingat stok menipis &amp; tagihan piutang otomatis aktif untuk akun CuanKit Pro.
                </span>
              </div>
              <Link
                href="/paket"
                onClick={() => setOpen(false)}
                className="inline-flex w-full items-center justify-center rounded-xl border border-forest/25 bg-forest-soft px-3 py-2 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
              >
                Lihat Paket Pro
              </Link>
            </div>
          ) : daftar.length === 0 ? (
            <div className="flex items-center gap-2.5 px-2 py-5 text-xs text-muted">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
              <span>Semua aman. Belum ada pengingat stok atau tagihan.</span>
            </div>
          ) : (
            <div className="mt-2 space-y-1">
              {daftar.map((item) => {
                const Icon =
                  item.tipe === "stok"
                    ? Boxes
                    : item.tipe === "utang"
                    ? HandCoins
                    : Crown;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-2.5 rounded-xl p-2.5 transition hover:bg-paperDark"
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-forest-soft text-forest">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-body text-xs font-semibold text-ink">
                        {item.judul}
                      </p>
                      <p className="mt-0.5 truncate font-body text-[11px] text-muted">
                        {item.detail}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
