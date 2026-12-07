import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import type { UserProfileData } from "@/components/FirebaseProvider";
import {
  evaluasiStatusLangganan,
  type PaketTier,
  type StatusLangganan,
  type SubscriptionProfileLike,
} from "@/lib/paket";

export type ModeAktivasiAdmin = "perpanjang" | "atur_ulang";

export interface SubscriptionLogRecord {
  id: string;
  targetUid: string;
  targetEmail: string;
  plan: PaketTier;
  subscriptionStatus: StatusLangganan;
  durationDays: number;
  paymentNote: string;
  activatedByUid: string;
  activatedByEmail: string;
  subscriptionStartAt?: Timestamp | null;
  subscriptionEndAt?: Timestamp | null;
  createdAt?: Timestamp;
}

export function hitungJadwalLanggananAdmin(params: {
  profilSekarang?: SubscriptionProfileLike | null;
  durasiHari: number;
  mode?: ModeAktivasiAdmin;
  now?: Date;
}): {
  startAt: Date;
  endAt: Date;
  hariAman: number;
  diperpanjangDariAktif: boolean;
} {
  const { profilSekarang, durasiHari, mode = "perpanjang", now = new Date() } = params;
  const nowMs = now.getTime();
  const hariAman = Math.min(3650, Math.max(1, Math.floor(durasiHari)));
  const evalSaatIni = evaluasiStatusLangganan(profilSekarang, nowMs);

  if (
    mode === "perpanjang" &&
    evalSaatIni.isProActive &&
    evalSaatIni.endAtMs !== null &&
    evalSaatIni.endAtMs > nowMs
  ) {
    const startMs =
      evalSaatIni.startAtMs !== null && evalSaatIni.startAtMs <= nowMs
        ? evalSaatIni.startAtMs
        : nowMs;
    const endAt = new Date(evalSaatIni.endAtMs + hariAman * 24 * 60 * 60 * 1000);
    return {
      startAt: new Date(startMs),
      endAt,
      hariAman,
      diperpanjangDariAktif: true,
    };
  }

  return {
    startAt: now,
    endAt: new Date(nowMs + hariAman * 24 * 60 * 60 * 1000),
    hariAman,
    diperpanjangDariAktif: false,
  };
}

export async function ambilDaftarPenggunaTerbaruAdmin(
  maksimal = 15
): Promise<UserProfileData[]> {
  try {
    const snap = await getDocs(
      query(collection(db, "users"), orderBy("createdAt", "desc"), limit(maksimal))
    );
    return snap.docs.map((d) => d.data() as UserProfileData);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "users");
  }
}

export async function cariPenggunaUntukAdmin(
  kataKunci: string
): Promise<UserProfileData[]> {
  const bersih = kataKunci.trim();
  if (!bersih) return ambilDaftarPenggunaTerbaruAdmin(15);

  try {
    if (bersih.includes("@")) {
      const snap = await getDocs(
        query(
          collection(db, "users"),
          where("email", "==", bersih.toLowerCase()),
          limit(5)
        )
      );
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as UserProfileData);
      }
      const snapExact = await getDocs(
        query(collection(db, "users"), where("email", "==", bersih), limit(5))
      );
      return snapExact.docs.map((d) => d.data() as UserProfileData);
    }

    if (/^[a-zA-Z0-9_-]{1,128}$/.test(bersih)) {
      const docSnap = await getDoc(doc(db, "users", bersih));
      if (docSnap.exists()) {
        return [docSnap.data() as UserProfileData];
      }
    }
    return [];
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, "users");
  }
}

export async function ambilRiwayatAktivasiAdmin(
  maksimal = 12
): Promise<SubscriptionLogRecord[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, "subscriptionLogs"),
        orderBy("createdAt", "desc"),
        limit(maksimal)
      )
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SubscriptionLogRecord, "id">),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "subscriptionLogs");
  }
}

export async function aktifkanProManualAdmin(params: {
  targetUid: string;
  targetEmail: string;
  durasiHari: number;
  paymentNote: string;
  adminUid: string;
  adminEmail: string;
  mode?: ModeAktivasiAdmin;
}): Promise<{ startAt: Date; endAt: Date; diperpanjangDariAktif: boolean }> {
  const {
    targetUid,
    targetEmail,
    durasiHari,
    paymentNote,
    adminUid,
    adminEmail,
    mode = "perpanjang",
  } = params;

  const userRef = doc(db, "users", targetUid);
  let profilTerkini: UserProfileData | null = null;
  try {
    const targetSnap = await getDoc(userRef);
    if (!targetSnap.exists()) {
      throw new Error("Akun pengguna target tidak ditemukan.");
    }
    profilTerkini = targetSnap.data() as UserProfileData;
  } catch (err) {
    if (err instanceof Error && err.message.includes("tidak ditemukan")) {
      throw err;
    }
    handleFirestoreError(err, OperationType.GET, `users/${targetUid}`);
  }

  const jadwal = hitungJadwalLanggananAdmin({
    profilSekarang: profilTerkini,
    durasiHari,
    mode,
  });

  const catatanDefault = jadwal.diperpanjangDariAktif
    ? `Perpanjangan Pro +${jadwal.hariAman} hari oleh admin`
    : `Aktivasi Pro ${jadwal.hariAman} hari oleh admin`;
  const catatan = paymentNote.trim().slice(0, 300) || catatanDefault;

  const logRef = doc(collection(db, "subscriptionLogs"));
  const batch = writeBatch(db);

  batch.update(userRef, {
    plan: "premium",
    subscriptionStatus: "active",
    subscriptionStartAt: Timestamp.fromDate(jadwal.startAt),
    subscriptionEndAt: Timestamp.fromDate(jadwal.endAt),
    updatedAt: serverTimestamp(),
  });

  batch.set(logRef, {
    targetUid,
    targetEmail: targetEmail.trim().slice(0, 160),
    plan: "premium",
    subscriptionStatus: "active",
    durationDays: jadwal.hariAman,
    paymentNote: catatan,
    activatedByUid: adminUid,
    activatedByEmail: adminEmail.trim().slice(0, 160),
    subscriptionStartAt: Timestamp.fromDate(jadwal.startAt),
    subscriptionEndAt: Timestamp.fromDate(jadwal.endAt),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return {
      startAt: jadwal.startAt,
      endAt: jadwal.endAt,
      diperpanjangDariAktif: jadwal.diperpanjangDariAktif,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function nonaktifkanProManualAdmin(params: {
  targetUid: string;
  targetEmail: string;
  statusAkhir: "expired" | "none";
  paymentNote: string;
  adminUid: string;
  adminEmail: string;
}): Promise<void> {
  const { targetUid, targetEmail, statusAkhir, paymentNote, adminUid, adminEmail } =
    params;
  const userRef = doc(db, "users", targetUid);
  const nowTs = Timestamp.now();
  let startTs: Timestamp | null = statusAkhir === "none" ? null : nowTs;

  if (statusAkhir === "expired") {
    try {
      const targetSnap = await getDoc(userRef);
      const existingStart = targetSnap.data()?.subscriptionStartAt;
      if (existingStart instanceof Timestamp && existingStart.toMillis() <= nowTs.toMillis()) {
        startTs = existingStart;
      }
    } catch {
      startTs = nowTs;
    }
  }

  const catatan =
    paymentNote.trim().slice(0, 300) || "Status Pro dinonaktifkan oleh admin";

  const logRef = doc(collection(db, "subscriptionLogs"));
  const batch = writeBatch(db);

  batch.update(userRef, {
    plan: "gratis",
    subscriptionStatus: statusAkhir,
    subscriptionStartAt: startTs,
    subscriptionEndAt: statusAkhir === "expired" ? nowTs : null,
    updatedAt: serverTimestamp(),
  });

  batch.set(logRef, {
    targetUid,
    targetEmail: targetEmail.trim().slice(0, 160),
    plan: "gratis",
    subscriptionStatus: statusAkhir,
    durationDays: 0,
    paymentNote: catatan,
    activatedByUid: adminUid,
    activatedByEmail: adminEmail.trim().slice(0, 160),
    subscriptionStartAt: startTs,
    subscriptionEndAt: statusAkhir === "expired" ? nowTs : null,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}
