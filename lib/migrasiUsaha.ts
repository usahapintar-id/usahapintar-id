import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import type { BusinessProfileRecord } from "@/lib/profilUsaha";

// Strategi migrasi non-destruktif bertahap untuk data CuanKit:
// 1. Tidak pernah menghapus atau menimpa businessId yang sudah ada di dokumen operasional.
// 2. Audit read-only memeriksa seluruh 9 koleksi operasional untuk menghitung dokumen tanpa businessId.
// 3. Jika akun memiliki 1 profil usaha, migrasi dapat menautkan data lama secara aman & idempoten.
//    Jika akun memiliki >= 2 profil usaha, sistem menolak penggabungan acak otomatis dan mewajibkan
//    pengguna memilih usaha tujuan secara sadar sebelum eksekusi.
// 4. Setiap eksekusi migrasi mencatat log audit permanen di /migrationLogs/{logId}.

export const KOLEKSI_OPERASIONAL_LAMA = [
  "transactions",
  "invoices",
  "inventory",
  "stockLogs",
  "debts",
  "debtPayments",
  "productionRecipes",
  "catalogStores",
  "catalogProducts",
] as const;

export type NamaKoleksiLama = (typeof KOLEKSI_OPERASIONAL_LAMA)[number];

const KOLEKSI_TANPA_UPDATED_AT = new Set<NamaKoleksiLama>([
  "stockLogs",
  "debtPayments",
]);

export interface HasilAuditKoleksiLama {
  collectionName: NamaKoleksiLama;
  totalSampled: number;
  tanpaBusinessId: number;
  sudahPunyaBusinessId: number;
  terkunciPro?: boolean;
}

export type StatusKesiapanMigrasi =
  | "bersih"
  | "perlu_profil_usaha"
  | "siap_satu_usaha"
  | "perlu_konfirmasi_manual";

export interface LaporanAuditMigrasi {
  perKoleksi: HasilAuditKoleksiLama[];
  totalDokumenDiperiksa: number;
  totalTanpaBusinessId: number;
  totalSudahTerhubung: number;
  statusKesiapan: StatusKesiapanMigrasi;
  alasan: string;
}

export interface MigrationLogRecord {
  id: string;
  ownerId: string;
  targetBusinessId: string;
  targetBusinessName: string;
  mode: "auto_single" | "manual_multi";
  collectionsMigrated: string[];
  totalUpdated: number;
  status: "completed" | "partial" | "skipped";
  note: string;
  createdAt?: Timestamp;
}

export function periksaDokumenButuhTautanUsaha(
  docData: Record<string, unknown>
): boolean {
  const raw = docData.businessId;
  return typeof raw !== "string" || raw.trim() === "";
}

export function siapkanRencanaBackfillIdempoten<
  T extends { id: string; businessId?: string }
>(docs: T[], defaultBusinessId: string): Array<{ id: string; businessId: string }> {
  const safeBizId = defaultBusinessId.trim();
  if (!safeBizId) return [];
  const rencana: Array<{ id: string; businessId: string }> = [];
  for (const item of docs) {
    if (periksaDokumenButuhTautanUsaha(item as unknown as Record<string, unknown>)) {
      rencana.push({ id: item.id, businessId: safeBizId });
    }
  }
  return rencana;
}

export function evaluasiKesiapanMigrasi(
  perKoleksi: HasilAuditKoleksiLama[],
  jumlahProfilUsaha: number
): LaporanAuditMigrasi {
  const totalDokumenDiperiksa = perKoleksi.reduce(
    (s, r) => s + r.totalSampled,
    0
  );
  const totalTanpaBusinessId = perKoleksi.reduce(
    (s, r) => s + r.tanpaBusinessId,
    0
  );
  const totalSudahTerhubung = perKoleksi.reduce(
    (s, r) => s + r.sudahPunyaBusinessId,
    0
  );

  let statusKesiapan: StatusKesiapanMigrasi = "bersih";
  let alasan =
    "Seluruh data operasional yang diperiksa sudah memiliki businessId dan terpisah rapi per usaha.";

  if (totalTanpaBusinessId > 0) {
    if (jumlahProfilUsaha <= 0) {
      statusKesiapan = "perlu_profil_usaha";
      alasan =
        "Ditemukan data lama tanpa businessId, tetapi Anda belum memiliki Profil Usaha. Buat atau impor 1 Profil Usaha terlebih dahulu.";
    } else if (jumlahProfilUsaha === 1) {
      statusKesiapan = "siap_satu_usaha";
      alasan =
        "Tersedia 1 Profil Usaha tunggal. Data lama yang belum memiliki businessId siap ditautkan secara aman dan idempoten.";
    } else {
      statusKesiapan = "perlu_konfirmasi_manual";
      alasan =
        "Anda memiliki lebih dari 1 Profil Usaha. Demi mencegah salah penggabungan antar bisnis, pilih usaha tujuan secara manual sebelum menautkan data lama.";
    }
  }

  return {
    perKoleksi,
    totalDokumenDiperiksa,
    totalTanpaBusinessId,
    totalSudahTerhubung,
    statusKesiapan,
    alasan,
  };
}

export async function auditDataLamaPenggunaReadOnly(
  uid: string
): Promise<HasilAuditKoleksiLama[]> {
  if (!uid) return [];
  const hasil: HasilAuditKoleksiLama[] = [];

  for (const colName of KOLEKSI_OPERASIONAL_LAMA) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where("ownerId", "==", uid), limit(300))
      );
      let tanpaBusinessId = 0;
      let sudahPunyaBusinessId = 0;
      for (const d of snap.docs) {
        if (periksaDokumenButuhTautanUsaha(d.data() as Record<string, unknown>)) {
          tanpaBusinessId += 1;
        } else {
          sudahPunyaBusinessId += 1;
        }
      }
      hasil.push({
        collectionName: colName,
        totalSampled: snap.size,
        tanpaBusinessId,
        sudahPunyaBusinessId,
        terkunciPro: false,
      });
    } catch {
      // Koleksi Pro-only ditolak untuk akun Gratis — tetap aman.
      hasil.push({
        collectionName: colName,
        totalSampled: 0,
        tanpaBusinessId: 0,
        sudahPunyaBusinessId: 0,
        terkunciPro: true,
      });
    }
  }

  return hasil;
}

export async function auditDataLamaLengkapFirestore(
  uid: string,
  businesses: BusinessProfileRecord[]
): Promise<LaporanAuditMigrasi> {
  const perKoleksi = await auditDataLamaPenggunaReadOnly(uid);
  return evaluasiKesiapanMigrasi(perKoleksi, businesses.length);
}

export async function jalankanMigrasiBertahapFirestore(params: {
  uid: string;
  targetBusinessId: string;
  targetBusinessName: string;
  businessesCount: number;
  mode: "auto_single" | "manual_multi";
  collectionsFilter?: NamaKoleksiLama[];
}): Promise<MigrationLogRecord> {
  const {
    uid,
    targetBusinessId,
    targetBusinessName,
    businessesCount,
    mode,
    collectionsFilter,
  } = params;

  const cleanBizId = (targetBusinessId || "").trim();
  const cleanBizName = (targetBusinessName || "").trim().slice(0, 120);

  if (!uid || !cleanBizId || !cleanBizName) {
    throw new Error("Usaha tujuan migrasi wajib dipilih secara valid.");
  }

  if (businessesCount >= 2 && mode === "auto_single") {
    throw new Error(
      "Akun memiliki lebih dari 1 profil usaha. Gunakan mode konfirmasi manual dan pilih usaha tujuan secara eksplisit."
    );
  }

  const targetCollections =
    collectionsFilter && collectionsFilter.length > 0
      ? collectionsFilter
      : [...KOLEKSI_OPERASIONAL_LAMA];

  const collectionsMigrated: string[] = [];
  const collectionsSkippedPro: string[] = [];
  let totalUpdated = 0;

  for (const colName of targetCollections) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where("ownerId", "==", uid), limit(350))
      );

      const candidates = snap.docs.filter((d) =>
        periksaDokumenButuhTautanUsaha(d.data() as Record<string, unknown>)
      );

      if (candidates.length === 0) {
        continue;
      }

      const batchSize = 350;
      for (let i = 0; i < candidates.length; i += batchSize) {
        const chunk = candidates.slice(i, i + batchSize);
        const batch = writeBatch(db);
        const withoutUpdatedAt = KOLEKSI_TANPA_UPDATED_AT.has(colName);

        for (const docSnap of chunk) {
          batch.update(
            doc(db, colName, docSnap.id),
            withoutUpdatedAt
              ? { businessId: cleanBizId }
              : { businessId: cleanBizId, updatedAt: serverTimestamp() }
          );
        }

        await batch.commit();
        totalUpdated += chunk.length;
      }

      collectionsMigrated.push(colName);
    } catch {
      collectionsSkippedPro.push(colName);
    }
  }

  const status: MigrationLogRecord["status"] =
    totalUpdated === 0
      ? "skipped"
      : collectionsSkippedPro.length > 0
      ? "partial"
      : "completed";

  const note =
    totalUpdated === 0
      ? "Tidak ada dokumen lama tanpa businessId yang perlu ditautkan."
      : collectionsSkippedPro.length > 0
      ? `Berhasil menautkan ${totalUpdated} dokumen ke "${cleanBizName}". ${collectionsSkippedPro.length} koleksi Pro dilewati karena status akun saat ini Gratis.`
      : `Berhasil menautkan ${totalUpdated} dokumen lama ke "${cleanBizName}" secara non-destruktif.`;

  const logRef = doc(collection(db, "migrationLogs"));
  const logPayload = {
    id: logRef.id,
    ownerId: uid,
    targetBusinessId: cleanBizId,
    targetBusinessName: cleanBizName,
    mode,
    collectionsMigrated: collectionsMigrated.slice(0, 20),
    totalUpdated,
    status,
    note: note.slice(0, 300),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(logRef, logPayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `migrationLogs/${logRef.id}`);
  }

  return {
    id: logRef.id,
    ownerId: uid,
    targetBusinessId: cleanBizId,
    targetBusinessName: cleanBizName,
    mode,
    collectionsMigrated: collectionsMigrated.slice(0, 20),
    totalUpdated,
    status,
    note,
  };
}

export async function muatRiwayatMigrasiFirestore(
  uid: string
): Promise<MigrationLogRecord[]> {
  if (!uid) return [];
  try {
    const snap = await getDocs(
      query(collection(db, "migrationLogs"), where("ownerId", "==", uid), limit(20))
    );
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MigrationLogRecord, "id">),
    }));
    list.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
    return list;
  } catch {
    return [];
  }
}
