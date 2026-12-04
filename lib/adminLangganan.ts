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
import type { PaketTier, StatusLangganan } from "@/lib/paket";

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
}): Promise<{ startAt: Date; endAt: Date }> {
  const { targetUid, targetEmail, durasiHari, paymentNote, adminUid, adminEmail } =
    params;
  const hariAman = Math.min(3650, Math.max(1, Math.floor(durasiHari)));
  const startAt = new Date();
  const endAt = new Date(startAt.getTime() + hariAman * 24 * 60 * 60 * 1000);
  const catatan = paymentNote.trim().slice(0, 300) || "Verifikasi transfer manual admin";

  const userRef = doc(db, "users", targetUid);
  const logRef = doc(collection(db, "subscriptionLogs"));
  const batch = writeBatch(db);

  batch.update(userRef, {
    plan: "premium",
    subscriptionStatus: "active",
    subscriptionStartAt: Timestamp.fromDate(startAt),
    subscriptionEndAt: Timestamp.fromDate(endAt),
    updatedAt: serverTimestamp(),
  });

  batch.set(logRef, {
    targetUid,
    targetEmail: targetEmail.trim().slice(0, 160),
    plan: "premium",
    subscriptionStatus: "active",
    durationDays: hariAman,
    paymentNote: catatan,
    activatedByUid: adminUid,
    activatedByEmail: adminEmail.trim().slice(0, 160),
    subscriptionStartAt: Timestamp.fromDate(startAt),
    subscriptionEndAt: Timestamp.fromDate(endAt),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { startAt, endAt };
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
  const nowTs = Timestamp.now();
  const catatan =
    paymentNote.trim().slice(0, 300) || "Status Pro dinonaktifkan oleh admin";

  const userRef = doc(db, "users", targetUid);
  const logRef = doc(collection(db, "subscriptionLogs"));
  const batch = writeBatch(db);

  batch.update(userRef, {
    plan: "gratis",
    subscriptionStatus: statusAkhir,
    subscriptionStartAt: statusAkhir === "none" ? null : nowTs,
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
    subscriptionStartAt: null,
    subscriptionEndAt: statusAkhir === "expired" ? nowTs : null,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}
