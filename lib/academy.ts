import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import type { PaketTier } from "@/lib/paket";

export type AcademyTier = "gratis" | "pro";

export type AcademyIllustrationKey =
  | "business-map"
  | "idea-filter"
  | "opportunity-matrix"
  | "capital-split"
  | "hpp-breakdown"
  | "pricing-ladder"
  | "first-customers"
  | "umkm-pillars"
  | "cashflow-loop"
  | "margin-tuning"
  | "stock-alert"
  | "sales-funnel"
  | "digital-catalog"
  | "scale-roadmap";

export interface AcademyTrack {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  targetAudience: string;
  order: number;
  requiredLessonIds: string[];
  isPublished: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademyModule {
  id: string;
  trackId: string;
  title: string;
  description: string;
  order: number;
  lessonIds: string[];
  isPublished: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademyLesson {
  id: string;
  trackId: string;
  moduleId: string;
  title: string;
  summary: string;
  objective: string;
  order: number;
  tier: AcademyTier;
  durationMinutes: number;
  toolHref: string;
  toolLabel: string;
  illustrationKey: AcademyIllustrationKey;
  isPublished: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademyLessonSection {
  heading: string;
  body: string;
  bullets: string[];
}

export interface AcademyCaseStudy {
  title: string;
  businessType: string;
  scenario: string;
  calculation: string;
  takeaway: string;
}

export interface AcademyLessonContent {
  lessonId: string;
  trackId: string;
  moduleId: string;
  tier: AcademyTier;
  isPublished: boolean;
  sections: AcademyLessonSection[];
  illustrationKey: AcademyIllustrationKey;
  illustrationTitle: string;
  illustrationCaption: string;
  caseStudy: AcademyCaseStudy;
  toolHref: string;
  toolLabel: string;
  updatedAt?: Timestamp;
}

export interface AcademyQuizQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface AcademyQuiz {
  lessonId: string;
  trackId: string;
  tier: AcademyTier;
  isPublished: boolean;
  passingScore: number;
  questions: AcademyQuizQuestion[];
  updatedAt?: Timestamp;
}

export interface AcademyQuizState {
  id: string;
  ownerId: string;
  userEmail: string;
  userName: string;
  lessonId: string;
  trackId: string;
  moduleId: string;
  answers: number[];
  correctFlags: boolean[];
  score: number;
  bestScore: number;
  passed: boolean;
  passedOnce: boolean;
  attemptCount: number;
  lastAttemptAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademyUserProgress {
  uid: string;
  userEmail: string;
  userName: string;
  completedLessonIds: string[];
  passedLessonIds: string[];
  earnedBadgeIds: string[];
  lastCompletedLessonId: string;
  lastPassedLessonId: string;
  lastEarnedBadgeId: string;
  updatedAt?: Timestamp;
}

export interface AcademyBadge {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  trackId: string;
  moduleId: string;
  requiredLessonIds: string[];
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademyCertificate {
  certNumber: string;
  ownerId: string;
  recipientName: string;
  recipientEmail: string;
  programType: "modul" | "jalur";
  programId: string;
  programTitle: string;
  trackTitle: string;
  issuedAt?: Timestamp;
  isRevoked: boolean;
  disclaimerText: string;
  issuedBy: "system" | "admin";
}

export const DISCLAIMER_SERTIFIKAT_RESMI =
  "Sertifikat ini merupakan sertifikat penyelesaian pembelajaran internal CuanKit Academy, bukan sertifikasi kompetensi resmi.";

export const BATAS_LULUS_KUIS = 70;

export function bolehAksesMateri(
  lessonTier: AcademyTier,
  effectivePlan: PaketTier,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  if (lessonTier === "gratis") return true;
  return effectivePlan === "premium";
}

export function buatQuizStateId(uid: string, lessonId: string): string {
  return `${uid}__${lessonId}`;
}

function hitungHashPendek(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(36).toUpperCase().padStart(5, "0").slice(0, 5);
  const partB = (h2 >>> 0).toString(36).toUpperCase().padStart(5, "0").slice(0, 5);
  return `${partA}${partB}`;
}

export function buatNomorSertifikat(
  uid: string,
  programType: "modul" | "jalur",
  programId: string
): string {
  const prefix = programType === "jalur" ? "J" : "M";
  const kode = hitungHashPendek(`${uid}::${programType}::${programId}`);
  return `CKA-${prefix}-${kode}`;
}

export interface HasilEvaluasiKuis {
  answers: number[];
  correctFlags: boolean[];
  correctCount: number;
  totalQuestions: number;
  score: number;
  passed: boolean;
}

export function nilaiKuisAcademy(
  questions: AcademyQuizQuestion[],
  answers: number[],
  passingScore = BATAS_LULUS_KUIS
): HasilEvaluasiKuis {
  const totalQuestions = questions.length;
  const safeAnswers = questions.map((_, idx) => {
    const val = answers[idx];
    return Number.isInteger(val) && val >= 0 && val <= 3 ? val : 0;
  });
  const correctFlags = questions.map((q, idx) => safeAnswers[idx] === q.correctIndex);
  const correctCount = correctFlags.filter(Boolean).length;

  let score = 0;
  if (totalQuestions > 0) {
    score = Math.round((correctCount * 100) / totalQuestions);
  }

  return {
    answers: safeAnswers,
    correctFlags,
    correctCount,
    totalQuestions,
    score,
    passed: score >= passingScore,
  };
}

export interface RingkasanProgresProgram {
  total: number;
  selesai: number;
  persen: number;
  lulusSemua: boolean;
}

export function hitungProgresModul(
  mod: Pick<AcademyModule, "lessonIds">,
  passedLessonIds: string[]
): RingkasanProgresProgram {
  const uniqueRequired = Array.from(new Set(mod.lessonIds.filter(Boolean)));
  const total = uniqueRequired.length;
  if (total === 0) {
    return { total: 0, selesai: 0, persen: 0, lulusSemua: false };
  }
  const passedSet = new Set(passedLessonIds);
  const selesai = uniqueRequired.filter((id) => passedSet.has(id)).length;
  const persen = Math.round((selesai / total) * 100);
  return {
    total,
    selesai,
    persen,
    lulusSemua: selesai === total,
  };
}

export function hitungProgresJalur(
  track: Pick<AcademyTrack, "requiredLessonIds">,
  passedLessonIds: string[]
): RingkasanProgresProgram {
  const uniqueRequired = Array.from(new Set(track.requiredLessonIds.filter(Boolean)));
  const total = uniqueRequired.length;
  if (total === 0) {
    return { total: 0, selesai: 0, persen: 0, lulusSemua: false };
  }
  const passedSet = new Set(passedLessonIds);
  const selesai = uniqueRequired.filter((id) => passedSet.has(id)).length;
  const persen = Math.round((selesai / total) * 100);
  return {
    total,
    selesai,
    persen,
    lulusSemua: selesai === total,
  };
}

export function evaluasiBadgeTerbuka(
  badges: AcademyBadge[],
  passedLessonIds: string[],
  currentEarnedBadgeIds: string[]
): AcademyBadge[] {
  const passedSet = new Set(passedLessonIds);
  const earnedSet = new Set(currentEarnedBadgeIds);
  return badges.filter(
    (badge) =>
      badge.isActive &&
      badge.requiredLessonIds.length > 0 &&
      !earnedSet.has(badge.id) &&
      badge.requiredLessonIds.every((lessonId) => passedSet.has(lessonId))
  );
}

export interface KatalogAcademy {
  tracks: AcademyTrack[];
  modules: AcademyModule[];
  lessons: AcademyLesson[];
  badges: AcademyBadge[];
}

export async function muatKatalogAcademy(
  includeUnpublished = false
): Promise<KatalogAcademy> {
  try {
    const qTracks = includeUnpublished
      ? query(collection(db, "academyTracks"), orderBy("order", "asc"))
      : query(
          collection(db, "academyTracks"),
          where("isPublished", "==", true),
          orderBy("order", "asc")
        );

    const qModules = includeUnpublished
      ? query(collection(db, "academyModules"), orderBy("order", "asc"))
      : query(
          collection(db, "academyModules"),
          where("isPublished", "==", true),
          orderBy("order", "asc")
        );

    const qLessons = includeUnpublished
      ? query(collection(db, "academyLessons"), orderBy("order", "asc"))
      : query(
          collection(db, "academyLessons"),
          where("isPublished", "==", true),
          orderBy("order", "asc")
        );

    const qBadges = includeUnpublished
      ? query(collection(db, "academyBadges"))
      : query(collection(db, "academyBadges"), where("isActive", "==", true));

    const [snapTracks, snapModules, snapLessons, snapBadges] = await Promise.all([
      getDocs(qTracks),
      getDocs(qModules),
      getDocs(qLessons),
      getDocs(qBadges),
    ]);

    return {
      tracks: snapTracks.docs.map((d) => d.data() as AcademyTrack),
      modules: snapModules.docs.map((d) => d.data() as AcademyModule),
      lessons: snapLessons.docs.map((d) => d.data() as AcademyLesson),
      badges: snapBadges.docs.map((d) => d.data() as AcademyBadge),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "academyTracks");
    throw err;
  }
}

export async function muatIsiMateriDanKuis(lessonId: string): Promise<{
  content: AcademyLessonContent | null;
  quiz: AcademyQuiz | null;
}> {
  const [contentSnap, quizSnap] = await Promise.all([
    getDoc(doc(db, "academyLessonContents", lessonId)),
    getDoc(doc(db, "academyQuizzes", lessonId)),
  ]);
  return {
    content: contentSnap.exists()
      ? (contentSnap.data() as AcademyLessonContent)
      : null,
    quiz: quizSnap.exists() ? (quizSnap.data() as AcademyQuiz) : null,
  };
}

export async function muatProgresUserAcademy(uid: string): Promise<{
  progress: AcademyUserProgress | null;
  quizStates: Record<string, AcademyQuizState>;
  certificates: AcademyCertificate[];
}> {
  try {
    const [progressSnap, quizSnap, certSnap] = await Promise.all([
      getDoc(doc(db, "academyUserProgress", uid)),
      getDocs(
        query(collection(db, "academyQuizStates"), where("ownerId", "==", uid))
      ),
      getDocs(
        query(collection(db, "academyCertificates"), where("ownerId", "==", uid))
      ),
    ]);

    const quizStates: Record<string, AcademyQuizState> = {};
    quizSnap.docs.forEach((d) => {
      const data = d.data() as Omit<AcademyQuizState, "id">;
      quizStates[data.lessonId] = { id: d.id, ...data };
    });

    const certificates = certSnap.docs
      .map((d) => d.data() as AcademyCertificate)
      .sort((a, b) => {
        const am = a.issuedAt?.toMillis?.() ?? 0;
        const bm = b.issuedAt?.toMillis?.() ?? 0;
        return bm - am;
      });

    return {
      progress: progressSnap.exists()
        ? (progressSnap.data() as AcademyUserProgress)
        : null,
      quizStates,
      certificates,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `academyUserProgress/${uid}`);
    throw err;
  }
}

export function sanitasiIdentitasPeserta(
  userEmail: string,
  userName: string
): { safeEmail: string; safeName: string } {
  const emailTrimmed = (userEmail || "").trim();
  const safeEmail = (
    emailTrimmed.length >= 3 ? emailTrimmed : "pengguna@cuankit.id"
  ).slice(0, 160);
  const nameTrimmed = (userName || "").trim();
  const safeName = (nameTrimmed || "Peserta CuanKit").slice(0, 100);
  return { safeEmail, safeName };
}

export async function tandaiMateriSelesaiBaca(params: {
  uid: string;
  userEmail: string;
  userName: string;
  lessonId: string;
}): Promise<AcademyUserProgress> {
  const { uid, userEmail, userName, lessonId } = params;
  const { safeEmail, safeName } = sanitasiIdentitasPeserta(userEmail, userName);
  const ref = doc(db, "academyUserProgress", uid);
  const progressPath = `academyUserProgress/${uid}`;

  let existing: AcademyUserProgress | null = null;
  try {
    const snap = await getDoc(ref);
    existing = snap.exists() ? (snap.data() as AcademyUserProgress) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, progressPath);
  }

  const completedSet = new Set(existing?.completedLessonIds ?? []);
  if (completedSet.has(lessonId) && existing) {
    return existing;
  }

  const nextCompleted = [...Array.from(completedSet), lessonId];
  const payload: AcademyUserProgress = {
    uid,
    userEmail: safeEmail,
    userName: safeName,
    completedLessonIds: nextCompleted,
    passedLessonIds: existing?.passedLessonIds ?? [],
    earnedBadgeIds: existing?.earnedBadgeIds ?? [],
    lastCompletedLessonId: lessonId,
    lastPassedLessonId: existing?.lastPassedLessonId ?? "",
    lastEarnedBadgeId: existing?.lastEarnedBadgeId ?? "",
  };

  try {
    if (!existing) {
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        userEmail: payload.userEmail,
        userName: payload.userName,
        completedLessonIds: payload.completedLessonIds,
        lastCompletedLessonId: payload.lastCompletedLessonId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      existing ? OperationType.UPDATE : OperationType.CREATE,
      progressPath
    );
  }
  return payload;
}

export interface SubmitQuizOutput {
  evaluasi: HasilEvaluasiKuis;
  quizState: AcademyQuizState;
  progress: AcademyUserProgress | null;
  newBadges: AcademyBadge[];
  newCertificates: AcademyCertificate[];
}

export async function kirimJawabanKuis(params: {
  uid: string;
  userEmail: string;
  userName: string;
  lesson: AcademyLesson;
  quiz: AcademyQuiz;
  answers: number[];
  tracks: AcademyTrack[];
  modules: AcademyModule[];
  badges: AcademyBadge[];
}): Promise<SubmitQuizOutput> {
  const {
    uid,
    userEmail,
    userName,
    lesson,
    quiz,
    answers,
    tracks,
    badges,
  } = params;

  const { safeEmail, safeName } = sanitasiIdentitasPeserta(userEmail, userName);
  const evaluasi = nilaiKuisAcademy(quiz.questions, answers, quiz.passingScore);

  const stateId = buatQuizStateId(uid, lesson.id);
  const statePath = `academyQuizStates/${stateId}`;
  const progressPath = `academyUserProgress/${uid}`;
  const stateRef = doc(db, "academyQuizStates", stateId);
  const progressRef = doc(db, "academyUserProgress", uid);

  let existingState: Omit<AcademyQuizState, "id"> | null = null;
  let existingProgress: AcademyUserProgress | null = null;
  try {
    const [stateSnap, progressSnap] = await Promise.all([
      getDoc(stateRef),
      getDoc(progressRef),
    ]);
    existingState = stateSnap.exists()
      ? (stateSnap.data() as Omit<AcademyQuizState, "id">)
      : null;
    existingProgress = progressSnap.exists()
      ? (progressSnap.data() as AcademyUserProgress)
      : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, statePath);
  }

  const nextAttemptCount = existingState ? existingState.attemptCount + 1 : 1;
  const nextBestScore = existingState
    ? Math.max(existingState.bestScore, evaluasi.score)
    : evaluasi.score;
  const nextPassedOnce = Boolean(existingState?.passedOnce || evaluasi.passed);

  const quizStatePayload = {
    ownerId: uid,
    userEmail: safeEmail,
    userName: safeName,
    lessonId: lesson.id,
    trackId: lesson.trackId,
    moduleId: lesson.moduleId,
    answers: evaluasi.answers,
    correctFlags: evaluasi.correctFlags,
    score: evaluasi.score,
    bestScore: nextBestScore,
    passed: evaluasi.passed,
    passedOnce: nextPassedOnce,
    attemptCount: nextAttemptCount,
    lastAttemptAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const prevCompleted = existingProgress?.completedLessonIds ?? [];
  const prevPassed = existingProgress?.passedLessonIds ?? [];
  const prevBadges = existingProgress?.earnedBadgeIds ?? [];

  const needCompletedAdd = !prevCompleted.includes(lesson.id);
  const needPassedAdd = evaluasi.passed && !prevPassed.includes(lesson.id);

  const nextCompleted = needCompletedAdd
    ? [...prevCompleted, lesson.id]
    : prevCompleted;
  const nextPassed = needPassedAdd ? [...prevPassed, lesson.id] : prevPassed;

  const unlockedBadges = evaluasiBadgeTerbuka(badges, nextPassed, prevBadges);
  const firstBadge = unlockedBadges[0] ?? null;
  const nextEarnedAfterFirst = firstBadge
    ? [...prevBadges, firstBadge.id]
    : prevBadges;

  const batch = writeBatch(db);
  if (!existingState) {
    batch.set(stateRef, quizStatePayload);
  } else {
    batch.update(stateRef, quizStatePayload);
  }

  const shouldWriteProgress =
    !existingProgress || needCompletedAdd || needPassedAdd || Boolean(firstBadge);

  const progressAfterFirst: AcademyUserProgress = {
    uid,
    userEmail: safeEmail,
    userName: safeName,
    completedLessonIds: nextCompleted,
    passedLessonIds: nextPassed,
    earnedBadgeIds: nextEarnedAfterFirst,
    lastCompletedLessonId: needCompletedAdd
      ? lesson.id
      : existingProgress?.lastCompletedLessonId ?? "",
    lastPassedLessonId: needPassedAdd
      ? lesson.id
      : existingProgress?.lastPassedLessonId ?? "",
    lastEarnedBadgeId: firstBadge
      ? firstBadge.id
      : existingProgress?.lastEarnedBadgeId ?? "",
  };

  if (shouldWriteProgress) {
    if (!existingProgress) {
      batch.set(progressRef, {
        ...progressAfterFirst,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(progressRef, {
        userEmail: safeEmail,
        userName: safeName,
        completedLessonIds: progressAfterFirst.completedLessonIds,
        passedLessonIds: progressAfterFirst.passedLessonIds,
        earnedBadgeIds: progressAfterFirst.earnedBadgeIds,
        lastCompletedLessonId: progressAfterFirst.lastCompletedLessonId,
        lastPassedLessonId: progressAfterFirst.lastPassedLessonId,
        lastEarnedBadgeId: progressAfterFirst.lastEarnedBadgeId,
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, statePath);
  }

  // Jika ada badge kedua/ketiga yang terbuka bersamaan (misal modul + jalur lulus serentak)
  let finalBadges = [...nextEarnedAfterFirst];
  for (let i = 1; i < unlockedBadges.length; i++) {
    const extraBadge = unlockedBadges[i];
    finalBadges = [...finalBadges, extraBadge.id];
    try {
      await updateDoc(progressRef, {
        earnedBadgeIds: finalBadges,
        lastEarnedBadgeId: extraBadge.id,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, progressPath);
    }
  }

  const finalProgress: AcademyUserProgress | null = shouldWriteProgress
    ? {
        ...progressAfterFirst,
        earnedBadgeIds: finalBadges,
        lastEarnedBadgeId:
          unlockedBadges[unlockedBadges.length - 1]?.id ||
          progressAfterFirst.lastEarnedBadgeId,
      }
    : existingProgress;

  // Terbitkan sertifikat otomatis tingkat jalur setelah seluruh materi & kuis jalur selesai + lulus
  const newCertificates: AcademyCertificate[] = [];
  if (evaluasi.passed) {
    const parentTrack = tracks.find((t) => t.id === lesson.trackId);
    const completedSet = new Set(nextCompleted);
    const semuaMateriJalurDibacaDanLulus =
      parentTrack &&
      hitungProgresJalur(parentTrack, nextPassed).lulusSemua &&
      parentTrack.requiredLessonIds.every((id) => completedSet.has(id));

    if (parentTrack && semuaMateriJalurDibacaDanLulus) {
      const certNum = buatNomorSertifikat(uid, "jalur", parentTrack.id);
      const certPath = `academyCertificates/${certNum}`;
      const certRef = doc(db, "academyCertificates", certNum);
      try {
        const certSnap = await getDoc(certRef);
        if (!certSnap.exists()) {
          const certData: Omit<AcademyCertificate, "issuedAt"> = {
            certNumber: certNum,
            ownerId: uid,
            recipientName: safeName,
            recipientEmail: safeEmail,
            programType: "jalur",
            programId: parentTrack.id,
            programTitle: `Jalur ${parentTrack.title}`,
            trackTitle: parentTrack.title,
            isRevoked: false,
            disclaimerText: DISCLAIMER_SERTIFIKAT_RESMI,
            issuedBy: "system",
          };
          await setDoc(certRef, { ...certData, issuedAt: serverTimestamp() });
          newCertificates.push(certData);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, certPath);
      }
    }
  }

  return {
    evaluasi,
    quizState: {
      id: stateId,
      ownerId: uid,
      userEmail: safeEmail,
      userName: safeName,
      lessonId: lesson.id,
      trackId: lesson.trackId,
      moduleId: lesson.moduleId,
      answers: evaluasi.answers,
      correctFlags: evaluasi.correctFlags,
      score: evaluasi.score,
      bestScore: nextBestScore,
      passed: evaluasi.passed,
      passedOnce: nextPassedOnce,
      attemptCount: nextAttemptCount,
    },
    progress: finalProgress,
    newBadges: unlockedBadges,
    newCertificates,
  };
}

export async function muatSertifikatByNomor(
  certNumber: string
): Promise<AcademyCertificate | null> {
  if (!certNumber || !/^[a-zA-Z0-9_-]{6,40}$/.test(certNumber)) {
    return null;
  }
  const snap = await getDoc(doc(db, "academyCertificates", certNumber));
  return snap.exists() ? (snap.data() as AcademyCertificate) : null;
}

// ---- Admin CMS Operations (Strictly protected by isAdmin() in Firestore Rules) ----

export interface HasilPublikasiKurikulum {
  totalOps: number;
  createdCount: number;
  updatedCount: number;
  removedCount: number;
}

export async function publikasikanKurikulumAwalAdmin(
  seed: {
    tracks: Omit<AcademyTrack, "createdAt" | "updatedAt">[];
    modules: Omit<AcademyModule, "createdAt" | "updatedAt">[];
    lessons: Omit<AcademyLesson, "createdAt" | "updatedAt">[];
    contents: Omit<AcademyLessonContent, "updatedAt">[];
    quizzes: Omit<AcademyQuiz, "updatedAt">[];
    badges: Omit<AcademyBadge, "createdAt" | "updatedAt">[];
  },
  legacyIdsToClean?: {
    modules?: string[];
    lessons?: string[];
    badges?: string[];
  }
): Promise<HasilPublikasiKurikulum> {
  const [
    snapTracks,
    snapModules,
    snapLessons,
    snapContents,
    snapQuizzes,
    snapBadges,
  ] = await Promise.all([
    getDocs(collection(db, "academyTracks")),
    getDocs(collection(db, "academyModules")),
    getDocs(collection(db, "academyLessons")),
    getDocs(collection(db, "academyLessonContents")),
    getDocs(collection(db, "academyQuizzes")),
    getDocs(collection(db, "academyBadges")),
  ]);

  const existingTracks = new Map<string, Timestamp | undefined>();
  snapTracks.docs.forEach((d) =>
    existingTracks.set(d.id, d.data().createdAt as Timestamp | undefined)
  );

  const existingModules = new Map<string, Timestamp | undefined>();
  snapModules.docs.forEach((d) =>
    existingModules.set(d.id, d.data().createdAt as Timestamp | undefined)
  );

  const existingLessons = new Map<string, Timestamp | undefined>();
  snapLessons.docs.forEach((d) =>
    existingLessons.set(d.id, d.data().createdAt as Timestamp | undefined)
  );

  const existingContents = new Set(snapContents.docs.map((d) => d.id));
  const existingQuizzes = new Set(snapQuizzes.docs.map((d) => d.id));

  const existingBadges = new Map<string, Timestamp | undefined>();
  snapBadges.docs.forEach((d) =>
    existingBadges.set(d.id, d.data().createdAt as Timestamp | undefined)
  );

  type BatchOp =
    | {
        type: "set";
        ref: ReturnType<typeof doc>;
        data: Record<string, unknown>;
      }
    | { type: "delete"; ref: ReturnType<typeof doc> };

  const pendingOps: BatchOp[] = [];
  let createdCount = 0;
  let updatedCount = 0;
  let removedCount = 0;

  for (const t of seed.tracks) {
    const prevCreatedAt = existingTracks.get(t.id);
    if (prevCreatedAt) updatedCount++;
    else createdCount++;
    pendingOps.push({
      type: "set",
      ref: doc(db, "academyTracks", t.id),
      data: {
        ...t,
        createdAt: prevCreatedAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  for (const m of seed.modules) {
    const prevCreatedAt = existingModules.get(m.id);
    if (prevCreatedAt) updatedCount++;
    else createdCount++;
    pendingOps.push({
      type: "set",
      ref: doc(db, "academyModules", m.id),
      data: {
        ...m,
        createdAt: prevCreatedAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  for (const l of seed.lessons) {
    const prevCreatedAt = existingLessons.get(l.id);
    if (prevCreatedAt) updatedCount++;
    else createdCount++;
    pendingOps.push({
      type: "set",
      ref: doc(db, "academyLessons", l.id),
      data: {
        ...l,
        createdAt: prevCreatedAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  for (const c of seed.contents) {
    if (existingContents.has(c.lessonId)) updatedCount++;
    else createdCount++;
    pendingOps.push({
      type: "set",
      ref: doc(db, "academyLessonContents", c.lessonId),
      data: {
        ...c,
        updatedAt: serverTimestamp(),
      },
    });
  }

  for (const q of seed.quizzes) {
    if (existingQuizzes.has(q.lessonId)) updatedCount++;
    else createdCount++;
    pendingOps.push({
      type: "set",
      ref: doc(db, "academyQuizzes", q.lessonId),
      data: {
        ...q,
        updatedAt: serverTimestamp(),
      },
    });
  }

  for (const b of seed.badges) {
    const prevCreatedAt = existingBadges.get(b.id);
    if (prevCreatedAt) updatedCount++;
    else createdCount++;
    pendingOps.push({
      type: "set",
      ref: doc(db, "academyBadges", b.id),
      data: {
        ...b,
        createdAt: prevCreatedAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  // Bersihkan ID draft kurikulum lama hanya jika eksis di Firestore (progres/kuis/sertifikat user tetap aman)
  if (legacyIdsToClean) {
    const seedModuleIds = new Set(seed.modules.map((m) => m.id));
    const seedLessonIds = new Set(seed.lessons.map((l) => l.id));
    const seedBadgeIds = new Set(seed.badges.map((b) => b.id));

    for (const oldModId of legacyIdsToClean.modules ?? []) {
      if (!seedModuleIds.has(oldModId) && existingModules.has(oldModId)) {
        pendingOps.push({
          type: "delete",
          ref: doc(db, "academyModules", oldModId),
        });
        removedCount++;
      }
    }

    for (const oldLessonId of legacyIdsToClean.lessons ?? []) {
      if (!seedLessonIds.has(oldLessonId)) {
        if (existingLessons.has(oldLessonId)) {
          pendingOps.push({
            type: "delete",
            ref: doc(db, "academyLessons", oldLessonId),
          });
          removedCount++;
        }
        if (existingContents.has(oldLessonId)) {
          pendingOps.push({
            type: "delete",
            ref: doc(db, "academyLessonContents", oldLessonId),
          });
          removedCount++;
        }
        if (existingQuizzes.has(oldLessonId)) {
          pendingOps.push({
            type: "delete",
            ref: doc(db, "academyQuizzes", oldLessonId),
          });
          removedCount++;
        }
      }
    }

    for (const oldBadgeId of legacyIdsToClean.badges ?? []) {
      if (!seedBadgeIds.has(oldBadgeId) && existingBadges.has(oldBadgeId)) {
        pendingOps.push({
          type: "delete",
          ref: doc(db, "academyBadges", oldBadgeId),
        });
        removedCount++;
      }
    }
  }

  const CHUNK_SIZE = 400;
  for (let i = 0; i < pendingOps.length; i += CHUNK_SIZE) {
    const chunk = pendingOps.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      if (op.type === "set") {
        batch.set(op.ref, op.data);
      } else {
        batch.delete(op.ref);
      }
    }
    await batch.commit();
  }

  return {
    totalOps: pendingOps.length,
    createdCount,
    updatedCount,
    removedCount,
  };
}

export async function simpanTrackAdmin(
  track: Omit<AcademyTrack, "createdAt" | "updatedAt">,
  isNew: boolean
): Promise<void> {
  const ref = doc(db, "academyTracks", track.id);
  if (isNew) {
    await setDoc(ref, {
      ...track,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    const snap = await getDoc(ref);
    const createdAt = snap.exists() ? snap.data().createdAt : serverTimestamp();
    await setDoc(ref, {
      ...track,
      createdAt,
      updatedAt: serverTimestamp(),
    });
  }
}

export async function hapusTrackAdmin(trackId: string): Promise<void> {
  await deleteDoc(doc(db, "academyTracks", trackId));
}

export async function simpanModuleAdmin(
  mod: Omit<AcademyModule, "createdAt" | "updatedAt">,
  isNew: boolean
): Promise<void> {
  const ref = doc(db, "academyModules", mod.id);
  if (isNew) {
    await setDoc(ref, {
      ...mod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    const snap = await getDoc(ref);
    const createdAt = snap.exists() ? snap.data().createdAt : serverTimestamp();
    await setDoc(ref, {
      ...mod,
      createdAt,
      updatedAt: serverTimestamp(),
    });
  }
}

export async function hapusModuleAdmin(moduleId: string): Promise<void> {
  await deleteDoc(doc(db, "academyModules", moduleId));
}

export async function simpanLessonLengkapAdmin(params: {
  lesson: Omit<AcademyLesson, "createdAt" | "updatedAt">;
  content: Omit<AcademyLessonContent, "updatedAt">;
  quiz: Omit<AcademyQuiz, "updatedAt">;
  isNew: boolean;
}): Promise<void> {
  const { lesson, content, quiz, isNew } = params;
  const lessonRef = doc(db, "academyLessons", lesson.id);
  const contentRef = doc(db, "academyLessonContents", lesson.id);
  const quizRef = doc(db, "academyQuizzes", lesson.id);

  const [lessonSnap, modSnap, trackSnap] = await Promise.all([
    getDoc(lessonRef),
    getDoc(doc(db, "academyModules", lesson.moduleId)),
    getDoc(doc(db, "academyTracks", lesson.trackId)),
  ]);

  const createdAt =
    !isNew && lessonSnap.exists() ? lessonSnap.data().createdAt : serverTimestamp();

  const batch = writeBatch(db);
  batch.set(lessonRef, {
    ...lesson,
    createdAt,
    updatedAt: serverTimestamp(),
  });
  batch.set(contentRef, {
    ...content,
    tier: lesson.tier,
    isPublished: lesson.isPublished,
    trackId: lesson.trackId,
    moduleId: lesson.moduleId,
    toolHref: lesson.toolHref,
    toolLabel: lesson.toolLabel,
    illustrationKey: lesson.illustrationKey,
    updatedAt: serverTimestamp(),
  });
  batch.set(quizRef, {
    ...quiz,
    lessonId: lesson.id,
    trackId: lesson.trackId,
    tier: lesson.tier,
    isPublished: lesson.isPublished,
    passingScore: BATAS_LULUS_KUIS,
    updatedAt: serverTimestamp(),
  });

  if (modSnap.exists()) {
    const modData = modSnap.data() as AcademyModule;
    const nextIds = modData.lessonIds.includes(lesson.id)
      ? modData.lessonIds
      : [...modData.lessonIds, lesson.id];
    batch.update(modSnap.ref, {
      lessonIds: nextIds,
      updatedAt: serverTimestamp(),
    });
  }

  if (trackSnap.exists()) {
    const trackData = trackSnap.data() as AcademyTrack;
    const nextIds = trackData.requiredLessonIds.includes(lesson.id)
      ? trackData.requiredLessonIds
      : [...trackData.requiredLessonIds, lesson.id];
    batch.update(trackSnap.ref, {
      requiredLessonIds: nextIds,
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export async function hapusLessonAdmin(lesson: AcademyLesson): Promise<void> {
  const [modSnap, trackSnap] = await Promise.all([
    getDoc(doc(db, "academyModules", lesson.moduleId)),
    getDoc(doc(db, "academyTracks", lesson.trackId)),
  ]);

  const batch = writeBatch(db);
  batch.delete(doc(db, "academyLessons", lesson.id));
  batch.delete(doc(db, "academyLessonContents", lesson.id));
  batch.delete(doc(db, "academyQuizzes", lesson.id));

  if (modSnap.exists()) {
    const modData = modSnap.data() as AcademyModule;
    batch.update(modSnap.ref, {
      lessonIds: modData.lessonIds.filter((id) => id !== lesson.id),
      updatedAt: serverTimestamp(),
    });
  }

  if (trackSnap.exists()) {
    const trackData = trackSnap.data() as AcademyTrack;
    batch.update(trackSnap.ref, {
      requiredLessonIds: trackData.requiredLessonIds.filter(
        (id) => id !== lesson.id
      ),
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export async function simpanBadgeAdmin(
  badge: Omit<AcademyBadge, "createdAt" | "updatedAt">,
  isNew: boolean
): Promise<void> {
  const ref = doc(db, "academyBadges", badge.id);
  const snap = !isNew ? await getDoc(ref) : null;
  const createdAt = snap && snap.exists() ? snap.data().createdAt : serverTimestamp();
  await setDoc(ref, {
    ...badge,
    createdAt,
    updatedAt: serverTimestamp(),
  });
}

export async function hapusBadgeAdmin(badgeId: string): Promise<void> {
  await deleteDoc(doc(db, "academyBadges", badgeId));
}

export async function muatLaporanAdminAcademy(): Promise<{
  progressList: AcademyUserProgress[];
  quizStates: AcademyQuizState[];
  certificates: AcademyCertificate[];
}> {
  const [snapProgress, snapQuiz, snapCerts] = await Promise.all([
    getDocs(query(collection(db, "academyUserProgress"), limit(50))),
    getDocs(query(collection(db, "academyQuizStates"), limit(80))),
    getDocs(query(collection(db, "academyCertificates"), limit(80))),
  ]);

  return {
    progressList: snapProgress.docs.map((d) => d.data() as AcademyUserProgress),
    quizStates: snapQuiz.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AcademyQuizState, "id">),
    })),
    certificates: snapCerts.docs.map((d) => d.data() as AcademyCertificate),
  };
}

export async function terbitkanSertifikatAdmin(params: {
  ownerId: string;
  recipientName: string;
  recipientEmail: string;
  programType: "modul" | "jalur";
  programId: string;
  programTitle: string;
  trackTitle: string;
}): Promise<string> {
  const certNumber = buatNomorSertifikat(
    params.ownerId,
    params.programType,
    params.programId
  );
  await setDoc(doc(db, "academyCertificates", certNumber), {
    certNumber,
    ownerId: params.ownerId,
    recipientName: params.recipientName.slice(0, 100),
    recipientEmail: params.recipientEmail.slice(0, 160),
    programType: params.programType,
    programId: params.programId,
    programTitle: params.programTitle.slice(0, 140),
    trackTitle: params.trackTitle.slice(0, 140),
    issuedAt: serverTimestamp(),
    isRevoked: false,
    disclaimerText: DISCLAIMER_SERTIFIKAT_RESMI,
    issuedBy: "admin",
  });
  return certNumber;
}

export async function ubahStatusSertifikatAdmin(
  cert: AcademyCertificate,
  isRevoked: boolean
): Promise<void> {
  await setDoc(doc(db, "academyCertificates", cert.certNumber), {
    ...cert,
    isRevoked,
  });
}
