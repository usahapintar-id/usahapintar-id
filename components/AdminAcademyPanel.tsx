"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  Edit3,
  FolderPlus,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import {
  BATAS_LULUS_KUIS,
  hapusBadgeAdmin,
  hapusLessonAdmin,
  hapusModuleAdmin,
  hapusTrackAdmin,
  muatIsiMateriDanKuis,
  muatKatalogAcademy,
  muatLaporanAdminAcademy,
  publikasikanKurikulumAwalAdmin,
  simpanBadgeAdmin,
  simpanLessonLengkapAdmin,
  simpanModuleAdmin,
  simpanTrackAdmin,
  terbitkanSertifikatAdmin,
  ubahStatusSertifikatAdmin,
  type AcademyBadge,
  type AcademyCertificate,
  type AcademyIllustrationKey,
  type AcademyLesson,
  type AcademyLessonSection,
  type AcademyModule,
  type AcademyQuizQuestion,
  type AcademyQuizState,
  type AcademyTier,
  type AcademyTrack,
  type AcademyUserProgress,
} from "@/lib/academy";
import {
  KURIKULUM_AWAL_CUANKIT,
  LEGACY_ACADEMY_IDS_TO_CLEAN,
} from "@/lib/academyCurriculum";

type AdminTab = "kurikulum" | "materi" | "progres" | "badge" | "sertifikat";

const ILLUSTRATION_OPTIONS: { key: AcademyIllustrationKey; label: string }[] = [
  { key: "business-map", label: "Alur Uang Usaha" },
  { key: "idea-filter", label: "Saringan Ide Usaha" },
  { key: "opportunity-matrix", label: "Analisis Peluang & BEP" },
  { key: "capital-split", label: "Pembagian Modal Awal" },
  { key: "hpp-breakdown", label: "Komponen HPP" },
  { key: "pricing-ladder", label: "Tangga Harga Jual" },
  { key: "first-customers", label: "Pembeli Pertama" },
  { key: "umkm-pillars", label: "Fondasi UMKM Tertib" },
  { key: "cashflow-loop", label: "Arus Kas Sehat" },
  { key: "margin-tuning", label: "Optimasi Margin" },
  { key: "stock-alert", label: "Pengendalian Stok FIFO" },
  { key: "sales-funnel", label: "Tuas Kenaikan Penjualan" },
  { key: "digital-catalog", label: "Etalase Katalog Digital" },
  { key: "scale-roadmap", label: "Kesiapan Ekspansi" },
];

const DEFAULT_QUESTION: AcademyQuizQuestion = {
  question: "",
  options: ["", "", "", ""],
  correctIndex: 0,
  explanation: "",
};

function sanitasiSlugId(input: string, fallback: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return cleaned || fallback;
}

export default function AdminAcademyPanel() {
  const { user, isAdmin, authReady, authBusy, loginDenganGoogle } =
    useFirebaseAuth();

  const [tab, setTab] = useState<AdminTab>("kurikulum");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const [tracks, setTracks] = useState<AcademyTrack[]>([]);
  const [modules, setModules] = useState<AcademyModule[]>([]);
  const [lessons, setLessons] = useState<AcademyLesson[]>([]);
  const [badges, setBadges] = useState<AcademyBadge[]>([]);

  const [progressList, setProgressList] = useState<AcademyUserProgress[]>([]);
  const [quizStates, setQuizStates] = useState<AcademyQuizState[]>([]);
  const [certificates, setCertificates] = useState<AcademyCertificate[]>([]);

  // Form Track
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [trackIdInput, setTrackIdInput] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [trackSubtitle, setTrackSubtitle] = useState("");
  const [trackDesc, setTrackDesc] = useState("");
  const [trackAudience, setTrackAudience] = useState("");
  const [trackOrder, setTrackOrder] = useState(1);
  const [trackPublished, setTrackPublished] = useState(true);

  // Form Module
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [modIdInput, setModIdInput] = useState("");
  const [modTrackId, setModTrackId] = useState("");
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modOrder, setModOrder] = useState(1);
  const [modPublished, setModPublished] = useState(true);

  // Form Lesson + Content + Quiz
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [isNewLesson, setIsNewLesson] = useState(false);
  const [lId, setLId] = useState("");
  const [lTrackId, setLTrackId] = useState("");
  const [lModuleId, setLModuleId] = useState("");
  const [lTitle, setLTitle] = useState("");
  const [lSummary, setLSummary] = useState("");
  const [lObjective, setLObjective] = useState("");
  const [lOrder, setLOrder] = useState(1);
  const [lTier, setLTier] = useState<AcademyTier>("gratis");
  const [lDuration, setLDuration] = useState(4);
  const [lToolHref, setLToolHref] = useState("/kalkulator-hpp#kalkulator");
  const [lToolLabel, setLToolLabel] = useState("Buka Kalkulator HPP");
  const [lIllustrationKey, setLIllustrationKey] =
    useState<AcademyIllustrationKey>("hpp-breakdown");
  const [lPublished, setLPublished] = useState(true);
  const [lIllusTitle, setLIllusTitle] = useState("Ringkasan Konsep");
  const [lIllusCaption, setLIllusCaption] = useState("");
  const [lSections, setLSections] = useState<AcademyLessonSection[]>([
    { heading: "Poin Utama", body: "", bullets: [""] },
  ]);
  const [lCaseTitle, setLCaseTitle] = useState("");
  const [lCaseType, setLCaseType] = useState("UMKM Kuliner");
  const [lCaseScenario, setLCaseScenario] = useState("");
  const [lCaseCalc, setLCaseCalc] = useState("");
  const [lCaseTakeaway, setLCaseTakeaway] = useState("");
  const [lQuestions, setLQuestions] = useState<AcademyQuizQuestion[]>([
    { ...DEFAULT_QUESTION, options: ["", "", "", ""] },
    { ...DEFAULT_QUESTION, options: ["", "", "", ""] },
    { ...DEFAULT_QUESTION, options: ["", "", "", ""] },
  ]);

  // Form Badge
  const [editingBadgeId, setEditingBadgeId] = useState<string | null>(null);
  const [badgeIdInput, setBadgeIdInput] = useState("");
  const [badgeTitle, setBadgeTitle] = useState("");
  const [badgeDesc, setBadgeDesc] = useState("");
  const [badgeIcon, setBadgeIcon] = useState("award");
  const [badgeTrackId, setBadgeTrackId] = useState("");
  const [badgeReqLessons, setBadgeReqLessons] = useState<string[]>([]);
  const [badgeActive, setBadgeActive] = useState(true);

  // Form Sertifikat Manual
  const [certUid, setCertUid] = useState("");
  const [certName, setCertName] = useState("");
  const [certEmail, setCertEmail] = useState("");
  const [certProgramType, setCertProgramType] = useState<"modul" | "jalur">(
    "jalur"
  );
  const [certProgramId, setCertProgramId] = useState("");

  const muatSemuaAdmin = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [kat, lap] = await Promise.all([
        muatKatalogAcademy(true),
        muatLaporanAdminAcademy(),
      ]);
      setTracks(kat.tracks);
      setModules(kat.modules);
      setLessons(kat.lessons);
      setBadges(kat.badges);
      setProgressList(lap.progressList);
      setQuizStates(lap.quizStates);
      setCertificates(lap.certificates);

      if (kat.tracks.length > 0 && !modTrackId) {
        setModTrackId(kat.tracks[0].id);
        setLTrackId(kat.tracks[0].id);
        setBadgeTrackId(kat.tracks[0].id);
        setCertProgramId(kat.tracks[0].id);
      }
      if (kat.modules.length > 0 && !lModuleId) {
        setLModuleId(kat.modules[0].id);
      }
    } catch (err) {
      setPesan({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal memuat data Admin Academy.",
      });
    } finally {
      setLoading(false);
    }
  }, [isAdmin, lModuleId, modTrackId]);

  useEffect(() => {
    if (isAdmin) {
      void muatSemuaAdmin();
    }
  }, [isAdmin, muatSemuaAdmin]);

  if (!authReady) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-2xl bg-paperDark" />
        <div className="h-64 animate-pulse rounded-2xl bg-paperDark" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-surface p-8 text-center shadow-card">
        <Shield className="mx-auto h-10 w-10 text-forest" />
        <h2 className="mt-3 font-display text-xl font-bold text-ink">
          Panel Admin CuanKit Academy
        </h2>
        <p className="mt-2 font-body text-xs leading-relaxed text-muted">
          Silakan masuk menggunakan akun Google admin yang terotorisasi untuk
          mengelola jalur, modul, materi, kuis, badge, dan sertifikat.
        </p>
        <button
          type="button"
          disabled={authBusy}
          onClick={() => void loginDenganGoogle()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-xs font-semibold text-white hover:bg-forest"
        >
          <span>{authBusy ? "Menghubungkan..." : "Masuk Google Admin"}</span>
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-ledger/25 bg-surface p-8 text-center shadow-card">
        <Lock className="mx-auto h-10 w-10 text-ledger" />
        <h2 className="mt-3 font-display text-xl font-bold text-ink">
          Akses Dibatasi
        </h2>
        <p className="mt-2 font-body text-xs leading-relaxed text-muted">
          Halaman Panel Admin Academy hanya tersedia untuk admin resmi CuanKit.
        </p>
        <Link
          href="/academy"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-dark px-5 py-2.5 font-body text-xs font-semibold text-white hover:bg-forest"
        >
          <span>Kembali ke CuanKit Academy</span>
        </Link>
      </div>
    );
  }

  async function handlePublikasikanKurikulumAwal() {
    setBusy(true);
    setPesan(null);
    try {
      const res = await publikasikanKurikulumAwalAdmin(
        KURIKULUM_AWAL_CUANKIT,
        LEGACY_ACADEMY_IDS_TO_CLEAN
      );
      setPesan({
        tipe: "sukses",
        teks: `Kurikulum CuanKit Academy berhasil disinkronkan ke Firestore (${res.createdCount} dibuat, ${res.updatedCount} diperbarui, ${res.removedCount} draft lama dibersihkan: 2 jalur, 4 modul, 14 materi, 70 soal kuis, dan 10 badge). Progres peserta tetap aman.`,
      });
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal menyinkronkan kurikulum lengkap CuanKit Academy.",
      });
    } finally {
      setBusy(false);
    }
  }

  function pilihEditTrack(t: AcademyTrack) {
    setEditingTrackId(t.id);
    setTrackIdInput(t.id);
    setTrackTitle(t.title);
    setTrackSubtitle(t.subtitle);
    setTrackDesc(t.description);
    setTrackAudience(t.targetAudience);
    setTrackOrder(t.order);
    setTrackPublished(t.isPublished);
  }

  function resetFormTrack() {
    setEditingTrackId(null);
    setTrackIdInput("");
    setTrackTitle("");
    setTrackSubtitle("");
    setTrackDesc("");
    setTrackAudience("");
    setTrackOrder(tracks.length + 1);
    setTrackPublished(true);
  }

  async function handleSimpanTrack(e: React.FormEvent) {
    e.preventDefault();
    const id = editingTrackId ?? sanitasiSlugId(trackIdInput || trackTitle, `jalur-${Date.now()}`);
    if (!trackTitle.trim()) return;
    setBusy(true);
    setPesan(null);
    try {
      const existing = tracks.find((t) => t.id === id);
      await simpanTrackAdmin(
        {
          id,
          slug: id,
          title: trackTitle.trim().slice(0, 120),
          subtitle: trackSubtitle.trim().slice(0, 180),
          description: trackDesc.trim().slice(0, 400),
          targetAudience: trackAudience.trim().slice(0, 120),
          order: Math.max(1, Number(trackOrder) || 1),
          requiredLessonIds: existing?.requiredLessonIds ?? [],
          isPublished: trackPublished,
        },
        !editingTrackId
      );
      setPesan({ tipe: "sukses", teks: `Jalur "${trackTitle}" disimpan.` });
      resetFormTrack();
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menyimpan jalur.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleHapusTrack(trackId: string) {
    setBusy(true);
    setPesan(null);
    try {
      await hapusTrackAdmin(trackId);
      setPesan({ tipe: "sukses", teks: "Jalur dihapus." });
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menghapus jalur.",
      });
    } finally {
      setBusy(false);
    }
  }

  function pilihEditModule(m: AcademyModule) {
    setEditingModuleId(m.id);
    setModIdInput(m.id);
    setModTrackId(m.trackId);
    setModTitle(m.title);
    setModDesc(m.description);
    setModOrder(m.order);
    setModPublished(m.isPublished);
  }

  function resetFormModule() {
    setEditingModuleId(null);
    setModIdInput("");
    setModTrackId(tracks[0]?.id ?? "");
    setModTitle("");
    setModDesc("");
    setModOrder(modules.length + 1);
    setModPublished(true);
  }

  async function handleSimpanModule(e: React.FormEvent) {
    e.preventDefault();
    const id = editingModuleId ?? sanitasiSlugId(modIdInput || modTitle, `modul-${Date.now()}`);
    if (!modTitle.trim() || !modTrackId) return;
    setBusy(true);
    setPesan(null);
    try {
      const existing = modules.find((m) => m.id === id);
      await simpanModuleAdmin(
        {
          id,
          trackId: modTrackId,
          title: modTitle.trim().slice(0, 140),
          description: modDesc.trim().slice(0, 360),
          order: Math.max(1, Number(modOrder) || 1),
          lessonIds: existing?.lessonIds ?? [],
          isPublished: modPublished,
        },
        !editingModuleId
      );
      setPesan({ tipe: "sukses", teks: `Modul "${modTitle}" disimpan.` });
      resetFormModule();
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menyimpan modul.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleHapusModule(moduleId: string) {
    setBusy(true);
    setPesan(null);
    try {
      await hapusModuleAdmin(moduleId);
      setPesan({ tipe: "sukses", teks: "Modul dihapus." });
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menghapus modul.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function muatLessonKeEditor(lesson: AcademyLesson) {
    setSelectedLessonId(lesson.id);
    setIsNewLesson(false);
    setLId(lesson.id);
    setLTrackId(lesson.trackId);
    setLModuleId(lesson.moduleId);
    setLTitle(lesson.title);
    setLSummary(lesson.summary);
    setLObjective(lesson.objective);
    setLOrder(lesson.order);
    setLTier(lesson.tier);
    setLDuration(lesson.durationMinutes);
    setLToolHref(lesson.toolHref);
    setLToolLabel(lesson.toolLabel);
    setLIllustrationKey(lesson.illustrationKey);
    setLPublished(lesson.isPublished);

    try {
      const detail = await muatIsiMateriDanKuis(lesson.id);
      if (detail.content) {
        setLIllusTitle(detail.content.illustrationTitle);
        setLIllusCaption(detail.content.illustrationCaption);
        setLSections(
          detail.content.sections.length > 0
            ? detail.content.sections
            : [{ heading: "Poin Utama", body: "", bullets: [""] }]
        );
        setLCaseTitle(detail.content.caseStudy.title);
        setLCaseType(detail.content.caseStudy.businessType);
        setLCaseScenario(detail.content.caseStudy.scenario);
        setLCaseCalc(detail.content.caseStudy.calculation);
        setLCaseTakeaway(detail.content.caseStudy.takeaway);
      }
      if (detail.quiz) {
        setLQuestions(detail.quiz.questions);
      }
    } catch (err) {
      setPesan({
        tipe: "error",
        teks:
          err instanceof Error
            ? err.message
            : "Gagal memuat detail materi & soal kuis.",
      });
    }
  }

  function buatMateriBaru() {
    setIsNewLesson(true);
    setSelectedLessonId("");
    setLId("");
    setLTrackId(tracks[0]?.id ?? "");
    setLModuleId(modules[0]?.id ?? "");
    setLTitle("");
    setLSummary("");
    setLObjective("");
    setLOrder(lessons.length + 1);
    setLTier("gratis");
    setLDuration(4);
    setLToolHref("/kalkulator-hpp#kalkulator");
    setLToolLabel("Buka Kalkulator HPP");
    setLIllustrationKey("hpp-breakdown");
    setLPublished(true);
    setLIllusTitle("Ilustrasi Konsep");
    setLIllusCaption("Ringkasan alur praktis untuk pelaku UMKM.");
    setLSections([
      {
        heading: "Inti Materi",
        body: "Tuliskan penjelasan singkat maksimal 3–5 menit baca.",
        bullets: ["Poin praktik pertama"],
      },
    ]);
    setLCaseTitle("Contoh Kasus UMKM");
    setLCaseType("Usaha Mikro");
    setLCaseScenario("Gambaran singkat kondisi usaha sehari-hari.");
    setLCaseCalc("Simulasi perhitungan sederhana dalam rupiah.");
    setLCaseTakeaway("Pelajaran utama yang langsung bisa diterapkan.");
    setLQuestions([
      {
        question: "Pertanyaan evaluasi 1?",
        options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
        correctIndex: 0,
        explanation: "Pembahasan singkat jawaban benar.",
      },
      {
        question: "Pertanyaan evaluasi 2?",
        options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
        correctIndex: 1,
        explanation: "Pembahasan singkat jawaban benar.",
      },
      {
        question: "Pertanyaan evaluasi 3?",
        options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
        correctIndex: 2,
        explanation: "Pembahasan singkat jawaban benar.",
      },
    ]);
  }

  async function handleSimpanLesson(e: React.FormEvent) {
    e.preventDefault();
    const id = isNewLesson
      ? sanitasiSlugId(lId || lTitle, `materi-${Date.now()}`)
      : lId;
    if (!id || !lTitle.trim() || !lTrackId || !lModuleId) {
      setPesan({ tipe: "error", teks: "Lengkapi ID, judul, jalur, dan modul." });
      return;
    }
    if (lQuestions.length < 3 || lQuestions.length > 5) {
      setPesan({ tipe: "error", teks: "Setiap materi wajib memiliki 3 hingga 5 soal kuis." });
      return;
    }

    setBusy(true);
    setPesan(null);
    try {
      await simpanLessonLengkapAdmin({
        isNew: isNewLesson,
        lesson: {
          id,
          trackId: lTrackId,
          moduleId: lModuleId,
          title: lTitle.trim().slice(0, 140),
          summary: lSummary.trim().slice(0, 320),
          objective: lObjective.trim().slice(0, 320),
          order: Math.max(1, Number(lOrder) || 1),
          tier: lTier,
          durationMinutes: Math.min(60, Math.max(1, Number(lDuration) || 4)),
          toolHref: lToolHref.trim().slice(0, 120),
          toolLabel: lToolLabel.trim().slice(0, 80),
          illustrationKey: lIllustrationKey,
          isPublished: lPublished,
        },
        content: {
          lessonId: id,
          trackId: lTrackId,
          moduleId: lModuleId,
          tier: lTier,
          isPublished: lPublished,
          sections: lSections.map((s) => ({
            heading: s.heading.trim() || "Bagian Materi",
            body: s.body.trim() || "-",
            bullets: s.bullets.map((b) => b.trim()).filter(Boolean),
          })),
          illustrationKey: lIllustrationKey,
          illustrationTitle: lIllusTitle.trim().slice(0, 120) || lTitle.trim(),
          illustrationCaption: lIllusCaption.trim().slice(0, 240) || lSummary.trim(),
          caseStudy: {
            title: lCaseTitle.trim() || "Contoh Kasus",
            businessType: lCaseType.trim() || "UMKM",
            scenario: lCaseScenario.trim() || "-",
            calculation: lCaseCalc.trim() || "-",
            takeaway: lCaseTakeaway.trim() || "-",
          },
          toolHref: lToolHref.trim().slice(0, 120),
          toolLabel: lToolLabel.trim().slice(0, 80),
        },
        quiz: {
          lessonId: id,
          trackId: lTrackId,
          tier: lTier,
          isPublished: lPublished,
          passingScore: BATAS_LULUS_KUIS,
          questions: lQuestions.map((q) => ({
            question: q.question.trim().slice(0, 300),
            options: [
              q.options[0]?.trim() || "Opsi A",
              q.options[1]?.trim() || "Opsi B",
              q.options[2]?.trim() || "Opsi C",
              q.options[3]?.trim() || "Opsi D",
            ],
            correctIndex: q.correctIndex,
            explanation: q.explanation.trim().slice(0, 400) || "-",
          })),
        },
      });
      setPesan({
        tipe: "sukses",
        teks: `Materi "${lTitle}" (${lTier.toUpperCase()}) beserta kuis berhasil disimpan.`,
      });
      setIsNewLesson(false);
      setSelectedLessonId(id);
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menyimpan materi & kuis.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleHapusLesson(lesson: AcademyLesson) {
    setBusy(true);
    setPesan(null);
    try {
      await hapusLessonAdmin(lesson);
      setPesan({ tipe: "sukses", teks: `Materi "${lesson.title}" dihapus.` });
      if (selectedLessonId === lesson.id) {
        setSelectedLessonId("");
      }
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menghapus materi.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSimpanBadge(e: React.FormEvent) {
    e.preventDefault();
    const id = editingBadgeId ?? sanitasiSlugId(badgeIdInput || badgeTitle, `badge-${Date.now()}`);
    if (!badgeTitle.trim() || badgeReqLessons.length === 0) {
      setPesan({
        tipe: "error",
        teks: "Judul badge dan minimal 1 materi prasyarat wajib diisi.",
      });
      return;
    }
    setBusy(true);
    setPesan(null);
    try {
      await simpanBadgeAdmin(
        {
          id,
          title: badgeTitle.trim().slice(0, 100),
          description: badgeDesc.trim().slice(0, 240),
          iconKey: badgeIcon,
          trackId: badgeTrackId,
          moduleId: "",
          requiredLessonIds: badgeReqLessons,
          isActive: badgeActive,
        },
        !editingBadgeId
      );
      setPesan({ tipe: "sukses", teks: `Badge "${badgeTitle}" disimpan.` });
      setEditingBadgeId(null);
      setBadgeIdInput("");
      setBadgeTitle("");
      setBadgeDesc("");
      setBadgeReqLessons([]);
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menyimpan badge.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleTerbitkanSertifikatManual(e: React.FormEvent) {
    e.preventDefault();
    if (!certUid.trim() || !certName.trim() || !certEmail.trim() || !certProgramId) {
      setPesan({
        tipe: "error",
        teks: "Lengkapi UID, nama, email peserta, dan program sertifikat.",
      });
      return;
    }
    const mod = modules.find((m) => m.id === certProgramId);
    const trk = tracks.find((t) => t.id === certProgramId);
    const programTitle =
      certProgramType === "modul"
        ? mod?.title || certProgramId
        : trk
        ? `Jalur ${trk.title}`
        : certProgramId;
    const trackTitle =
      certProgramType === "modul"
        ? tracks.find((t) => t.id === mod?.trackId)?.title || "CuanKit Academy"
        : trk?.title || "CuanKit Academy";

    setBusy(true);
    setPesan(null);
    try {
      const no = await terbitkanSertifikatAdmin({
        ownerId: certUid.trim(),
        recipientName: certName.trim(),
        recipientEmail: certEmail.trim(),
        programType: certProgramType,
        programId: certProgramId,
        programTitle,
        trackTitle,
      });
      setPesan({
        tipe: "sukses",
        teks: `Sertifikat ${no} berhasil diterbitkan untuk ${certName}.`,
      });
      setCertUid("");
      setCertName("");
      setCertEmail("");
      await muatSemuaAdmin();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: err instanceof Error ? err.message : "Gagal menerbitkan sertifikat.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Panel Admin Academy */}
      <section className="rounded-2xl border border-forest/30 bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
              <Shield className="h-4 w-4" />
              <span>Panel Admin · Pengelola CuanKit Academy</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              CMS Materi, Kuis, Progres, Badge &amp; Sertifikat
            </h2>
            <p className="mt-1 font-body text-xs text-muted">
              Kelola jalur belajar, ubah materi Gratis/Pro, atur kuis pilihan
              ganda, dan pantau hasil belajar peserta CuanKit Academy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handlePublikasikanKurikulumAwal()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {busy
                  ? "Menyinkronkan..."
                  : "Publikasikan / Sinkronkan Kurikulum Lengkap (14 Materi · 70 Soal · 10 Badge)"}
              </span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => void muatSemuaAdmin()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3.5 py-2 font-body text-xs font-semibold text-ink hover:border-forest"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>

        {!loading && (lessons.length < 14 || badges.length < 10) && (
          <div className="mt-4 rounded-xl border border-brass/30 bg-brass-soft/50 px-4 py-3 font-body text-xs text-ink">
            <strong>Status Kurikulum Firestore:</strong> Saat ini tersimpan{" "}
            <strong>{lessons.length}</strong> materi dan{" "}
            <strong>{badges.length}</strong> badge. Klik tombol{" "}
            <strong>Publikasikan / Sinkronkan Kurikulum Lengkap</strong> di atas
            untuk memperbarui Firestore menjadi 2 jalur, 4 modul, 14 materi, 70
            soal kuis, dan 10 badge tanpa menghapus progres peserta.
          </div>
        )}

        {/* Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-ink/10 pt-4">
          {(
            [
              { id: "kurikulum", label: "Jalur & Modul", icon: FolderPlus },
              { id: "materi", label: "Materi & Kuis", icon: BookOpen },
              { id: "progres", label: "Progres & Nilai Kuis", icon: Users },
              { id: "badge", label: "Badge", icon: Trophy },
              { id: "sertifikat", label: "Sertifikat", icon: Award },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-body text-xs font-semibold transition ${
                  active
                    ? "border-forest bg-forest-soft text-forest-dark"
                    : "border-ink/10 bg-paper text-muted hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {pesan && (
        <p
          role={pesan.tipe === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 font-body text-xs font-medium ${
            pesan.tipe === "error"
              ? "border-ledger/20 bg-ledger/5 text-ledger"
              : "border-forest/20 bg-forest-soft text-forest-dark"
          }`}
        >
          {pesan.teks}
        </p>
      )}

      {/* TAB 1: JALUR & MODUL */}
      {tab === "kurikulum" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Kelola Jalur */}
          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3">
              <h3 className="font-display text-base font-bold text-ink">
                Jalur Pembelajaran ({tracks.length})
              </h3>
              {editingTrackId && (
                <button
                  type="button"
                  onClick={resetFormTrack}
                  className="font-body text-xs font-semibold text-forest hover:underline"
                >
                  + Jalur Baru
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2">
              {tracks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-body text-xs font-bold text-ink">
                      {t.order}. {t.title}{" "}
                      {!t.isPublished && (
                        <span className="font-mono text-[10px] text-ledger">
                          (Draft)
                        </span>
                      )}
                    </p>
                    <p className="truncate font-mono text-[11px] text-muted">
                      {t.id} · {t.requiredLessonIds.length} materi
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => pilihEditTrack(t)}
                      aria-label={`Edit jalur ${t.title}`}
                      className="rounded-lg border border-ink/15 bg-surface p-1.5 text-ink hover:border-forest hover:text-forest"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleHapusTrack(t.id)}
                      aria-label={`Hapus jalur ${t.title}`}
                      className="rounded-lg border border-ink/15 bg-surface p-1.5 text-muted hover:border-ledger hover:text-ledger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSimpanTrack} className="mt-4 space-y-3 border-t border-ink/10 pt-4">
              <p className="font-body text-xs font-bold text-ink">
                {editingTrackId ? `Edit Jalur (${editingTrackId})` : "Tambah Jalur Baru"}
              </p>
              {!editingTrackId && (
                <input
                  type="text"
                  value={trackIdInput}
                  onChange={(e) => setTrackIdInput(e.target.value)}
                  placeholder="ID Jalur (misal: ekspor-umkm)"
                  className="app-input text-xs"
                />
              )}
              <input
                type="text"
                required
                value={trackTitle}
                onChange={(e) => setTrackTitle(e.target.value)}
                placeholder="Judul Jalur"
                className="app-input text-xs"
              />
              <input
                type="text"
                value={trackSubtitle}
                onChange={(e) => setTrackSubtitle(e.target.value)}
                placeholder="Subjudul singkat"
                className="app-input text-xs"
              />
              <input
                type="text"
                value={trackAudience}
                onChange={(e) => setTrackAudience(e.target.value)}
                placeholder="Target peserta (misal: Pelaku UMKM)"
                className="app-input text-xs"
              />
              <textarea
                rows={2}
                value={trackDesc}
                onChange={(e) => setTrackDesc(e.target.value)}
                placeholder="Deskripsi jalur pembelajaran..."
                className="app-input text-xs"
              />
              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  min={1}
                  value={trackOrder}
                  onChange={(e) => setTrackOrder(Number(e.target.value) || 1)}
                  className="app-input w-24 text-xs"
                />
                <label className="inline-flex items-center gap-2 font-body text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={trackPublished}
                    onChange={(e) => setTrackPublished(e.target.checked)}
                    className="accent-forest"
                  />
                  <span>Dipublikasikan</span>
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Simpan Jalur</span>
                </button>
              </div>
            </form>
          </section>

          {/* Kelola Modul */}
          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3">
              <h3 className="font-display text-base font-bold text-ink">
                Modul Pembelajaran ({modules.length})
              </h3>
              {editingModuleId && (
                <button
                  type="button"
                  onClick={resetFormModule}
                  className="font-body text-xs font-semibold text-forest hover:underline"
                >
                  + Modul Baru
                </button>
              )}
            </div>

            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {modules.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-body text-xs font-bold text-ink">
                      {m.order}. {m.title}
                    </p>
                    <p className="truncate font-mono text-[11px] text-muted">
                      Jalur: {m.trackId} · {m.lessonIds.length} materi
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => pilihEditModule(m)}
                      aria-label={`Edit modul ${m.title}`}
                      className="rounded-lg border border-ink/15 bg-surface p-1.5 text-ink hover:border-forest hover:text-forest"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleHapusModule(m.id)}
                      aria-label={`Hapus modul ${m.title}`}
                      className="rounded-lg border border-ink/15 bg-surface p-1.5 text-muted hover:border-ledger hover:text-ledger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSimpanModule} className="mt-4 space-y-3 border-t border-ink/10 pt-4">
              <p className="font-body text-xs font-bold text-ink">
                {editingModuleId ? `Edit Modul (${editingModuleId})` : "Tambah Modul Baru"}
              </p>
              <select
                value={modTrackId}
                onChange={(e) => setModTrackId(e.target.value)}
                className="app-input text-xs"
              >
                {tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              {!editingModuleId && (
                <input
                  type="text"
                  value={modIdInput}
                  onChange={(e) => setModIdInput(e.target.value)}
                  placeholder="ID Modul (misal: modul-ekspor-1)"
                  className="app-input text-xs"
                />
              )}
              <input
                type="text"
                required
                value={modTitle}
                onChange={(e) => setModTitle(e.target.value)}
                placeholder="Judul Modul"
                className="app-input text-xs"
              />
              <textarea
                rows={2}
                value={modDesc}
                onChange={(e) => setModDesc(e.target.value)}
                placeholder="Deskripsi modul..."
                className="app-input text-xs"
              />
              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  min={1}
                  value={modOrder}
                  onChange={(e) => setModOrder(Number(e.target.value) || 1)}
                  className="app-input w-24 text-xs"
                />
                <label className="inline-flex items-center gap-2 font-body text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={modPublished}
                    onChange={(e) => setModPublished(e.target.checked)}
                    className="accent-forest"
                  />
                  <span>Dipublikasikan</span>
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Simpan Modul</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: MATERI & KUIS */}
      {tab === "materi" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Daftar Materi */}
          <section className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-card lg:col-span-4">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3">
              <h3 className="font-display text-sm font-bold text-ink">
                Daftar Materi ({lessons.length})
              </h3>
              <button
                type="button"
                onClick={buatMateriBaru}
                className="inline-flex items-center gap-1 rounded-lg bg-forest-dark px-2.5 py-1.5 font-body text-[11px] font-semibold text-white hover:bg-forest"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Materi Baru</span>
              </button>
            </div>

            <div className="mt-3 max-h-[600px] space-y-2 overflow-y-auto pr-1">
              {lessons.map((l) => {
                const active = selectedLessonId === l.id && !isNewLesson;
                return (
                  <div
                    key={l.id}
                    className={`rounded-xl border p-3 ${
                      active
                        ? "border-forest bg-forest-soft/50"
                        : "border-ink/10 bg-paper"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => void muatLessonKeEditor(l)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate font-body text-xs font-bold text-ink">
                          {l.order}. {l.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-muted">
                          {l.tier.toUpperCase()} · {l.durationMinutes} mnt ·{" "}
                          {l.isPublished ? "Terbit" : "Draft"}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleHapusLesson(l)}
                        aria-label={`Hapus materi ${l.title}`}
                        className="rounded-lg p-1 text-muted hover:text-ledger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Editor Materi & Kuis */}
          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card lg:col-span-8">
            {!selectedLessonId && !isNewLesson ? (
              <div className="py-12 text-center">
                <BookOpen className="mx-auto h-9 w-9 text-muted" />
                <p className="mt-2 font-body text-xs text-muted">
                  Pilih salah satu materi di sebelah kiri untuk mengedit isi,
                  pengaturan Gratis/Pro, dan soal kuis, atau klik{" "}
                  <strong>Materi Baru</strong>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSimpanLesson} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
                  <h3 className="font-display text-base font-bold text-ink">
                    {isNewLesson ? "Buat Materi & Kuis Baru" : `Edit Materi: ${lTitle}`}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLTier("gratis")}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                        lTier === "gratis"
                          ? "border-forest bg-forest-soft text-forest-dark"
                          : "border-ink/15 bg-paper text-muted"
                      }`}
                    >
                      Gratis
                    </button>
                    <button
                      type="button"
                      onClick={() => setLTier("pro")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                        lTier === "pro"
                          ? "border-brass bg-brass-soft text-brass"
                          : "border-ink/15 bg-paper text-muted"
                      }`}
                    >
                      <Crown className="h-3 w-3" />
                      <span>Pro</span>
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {isNewLesson && (
                    <div>
                      <label className="block font-body text-[11px] font-semibold text-ink">
                        ID Materi (Slug)
                      </label>
                      <input
                        type="text"
                        value={lId}
                        onChange={(e) => setLId(e.target.value)}
                        placeholder="contoh: mulai-kelola-cashflow"
                        className="app-input mt-1 text-xs"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block font-body text-[11px] font-semibold text-ink">
                      Judul Materi
                    </label>
                    <input
                      type="text"
                      required
                      value={lTitle}
                      onChange={(e) => setLTitle(e.target.value)}
                      className="app-input mt-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-body text-[11px] font-semibold text-ink">
                      Jalur Pembelajaran
                    </label>
                    <select
                      value={lTrackId}
                      onChange={(e) => setLTrackId(e.target.value)}
                      className="app-input mt-1 text-xs"
                    >
                      {tracks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-body text-[11px] font-semibold text-ink">
                      Modul
                    </label>
                    <select
                      value={lModuleId}
                      onChange={(e) => setLModuleId(e.target.value)}
                      className="app-input mt-1 text-xs"
                    >
                      {modules
                        .filter((m) => !lTrackId || m.trackId === lTrackId)
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-body text-[11px] font-semibold text-ink">
                      Urutan / Durasi (Menit)
                    </label>
                    <div className="mt-1 grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        value={lOrder}
                        onChange={(e) => setLOrder(Number(e.target.value) || 1)}
                        className="app-input text-xs"
                      />
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={lDuration}
                        onChange={(e) => setLDuration(Number(e.target.value) || 4)}
                        className="app-input text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-body text-[11px] font-semibold text-ink">
                      Ilustrasi &amp; Tools Terkait
                    </label>
                    <select
                      value={lIllustrationKey}
                      onChange={(e) =>
                        setLIllustrationKey(e.target.value as AcademyIllustrationKey)
                      }
                      className="app-input mt-1 text-xs"
                    >
                      {ILLUSTRATION_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={lToolHref}
                    onChange={(e) => setLToolHref(e.target.value)}
                    placeholder="Rute Tool (misal: /kalkulator-hpp#kalkulator)"
                    className="app-input text-xs"
                  />
                  <input
                    type="text"
                    value={lToolLabel}
                    onChange={(e) => setLToolLabel(e.target.value)}
                    placeholder="Label Tombol Tool"
                    className="app-input text-xs"
                  />
                </div>

                <textarea
                  rows={2}
                  required
                  value={lSummary}
                  onChange={(e) => setLSummary(e.target.value)}
                  placeholder="Ringkasan materi"
                  className="app-input text-xs"
                />
                <textarea
                  rows={2}
                  value={lObjective}
                  onChange={(e) => setLObjective(e.target.value)}
                  placeholder="Ringkasan tujuan pembelajaran"
                  className="app-input text-xs"
                />

                {/* Bagian Materi */}
                <div className="space-y-3 border-t border-ink/10 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="font-body text-xs font-bold text-ink">
                      Bagian Microlearning ({lSections.length})
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setLSections((prev) => [
                          ...prev,
                          { heading: "", body: "", bullets: [""] },
                        ])
                      }
                      className="font-body text-xs font-semibold text-forest hover:underline"
                    >
                      + Tambah Bagian
                    </button>
                  </div>
                  {lSections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-xl border border-ink/10 bg-paper p-3"
                    >
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) =>
                          setLSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, heading: e.target.value } : item
                            )
                          )
                        }
                        placeholder={`Subjudul Bagian ${idx + 1}`}
                        className="app-input text-xs"
                      />
                      <textarea
                        rows={2}
                        value={sec.body}
                        onChange={(e) =>
                          setLSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, body: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Isi paragraf singkat"
                        className="app-input text-xs"
                      />
                      <textarea
                        rows={2}
                        value={sec.bullets.join("\n")}
                        onChange={(e) =>
                          setLSections((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, bullets: e.target.value.split("\n") }
                                : item
                            )
                          )
                        }
                        placeholder="Poin ringkas (pisahkan dengan baris baru)"
                        className="app-input text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* Contoh Kasus */}
                <div className="space-y-2 border-t border-ink/10 pt-3">
                  <p className="font-body text-xs font-bold text-ink">
                    Contoh Kasus Ilustrasi
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={lCaseTitle}
                      onChange={(e) => setLCaseTitle(e.target.value)}
                      placeholder="Judul kasus"
                      className="app-input text-xs"
                    />
                    <input
                      type="text"
                      value={lCaseType}
                      onChange={(e) => setLCaseType(e.target.value)}
                      placeholder="Jenis usaha"
                      className="app-input text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={lCaseScenario}
                    onChange={(e) => setLCaseScenario(e.target.value)}
                    placeholder="Skenario singkat"
                    className="app-input text-xs"
                  />
                  <textarea
                    rows={2}
                    value={lCaseCalc}
                    onChange={(e) => setLCaseCalc(e.target.value)}
                    placeholder="Simulasi angka"
                    className="app-input text-xs"
                  />
                  <input
                    type="text"
                    value={lCaseTakeaway}
                    onChange={(e) => setLCaseTakeaway(e.target.value)}
                    placeholder="Pelajaran utama"
                    className="app-input text-xs"
                  />
                </div>

                {/* Editor Kuis (3-5 Soal) */}
                <div className="space-y-3 border-t border-ink/10 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="font-body text-xs font-bold text-ink">
                      Kuis Pilihan Ganda ({lQuestions.length}/5 Soal · Nilai Lulus 70)
                    </p>
                    {lQuestions.length < 5 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLQuestions((prev) => [
                            ...prev,
                            { ...DEFAULT_QUESTION, options: ["", "", "", ""] },
                          ])
                        }
                        className="font-body text-xs font-semibold text-forest hover:underline"
                      >
                        + Tambah Soal
                      </button>
                    )}
                  </div>

                  {lQuestions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="space-y-2 rounded-xl border border-ink/10 bg-paper p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold text-ink">
                          Soal #{qIdx + 1}
                        </span>
                        {lQuestions.length > 3 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLQuestions((prev) =>
                                prev.filter((_, idx) => idx !== qIdx)
                              )
                            }
                            className="font-body text-[11px] text-ledger hover:underline"
                          >
                            Hapus soal
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        required
                        value={q.question}
                        onChange={(e) =>
                          setLQuestions((prev) =>
                            prev.map((item, i) =>
                              i === qIdx ? { ...item, question: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Pertanyaan kuis"
                        className="app-input text-xs"
                      />
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oIdx) => (
                          <input
                            key={oIdx}
                            type="text"
                            required
                            value={opt}
                            onChange={(e) =>
                              setLQuestions((prev) =>
                                prev.map((item, i) => {
                                  if (i !== qIdx) return item;
                                  const nextOpts = [...item.options] as [
                                    string,
                                    string,
                                    string,
                                    string
                                  ];
                                  nextOpts[oIdx] = e.target.value;
                                  return { ...item, options: nextOpts };
                                })
                              )
                            }
                            placeholder={`Opsi ${String.fromCharCode(65 + oIdx)}`}
                            className="app-input text-xs"
                          />
                        ))}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <select
                          value={q.correctIndex}
                          onChange={(e) =>
                            setLQuestions((prev) =>
                              prev.map((item, i) =>
                                i === qIdx
                                  ? {
                                      ...item,
                                      correctIndex: Number(e.target.value) as
                                        | 0
                                        | 1
                                        | 2
                                        | 3,
                                    }
                                  : item
                              )
                            )
                          }
                          className="app-input text-xs"
                        >
                          <option value={0}>Jawaban Benar: A</option>
                          <option value={1}>Jawaban Benar: B</option>
                          <option value={2}>Jawaban Benar: C</option>
                          <option value={3}>Jawaban Benar: D</option>
                        </select>
                        <input
                          type="text"
                          required
                          value={q.explanation}
                          onChange={(e) =>
                            setLQuestions((prev) =>
                              prev.map((item, i) =>
                                i === qIdx
                                  ? { ...item, explanation: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Pembahasan jawaban"
                          className="app-input text-xs sm:col-span-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
                  <label className="inline-flex items-center gap-2 font-body text-xs font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={lPublished}
                      onChange={(e) => setLPublished(e.target.checked)}
                      className="accent-forest"
                    />
                    <span>Terbitkan ke Pengguna</span>
                  </label>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-5 py-2 font-body text-xs font-semibold text-white hover:bg-forest disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>{busy ? "Menyimpan..." : "Simpan Materi & Kuis"}</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: PROGRES & HASIL KUIS */}
      {tab === "progres" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <h3 className="font-display text-base font-bold text-ink">
              Progres Peserta ({progressList.length})
            </h3>
            {progressList.length === 0 ? (
              <p className="mt-3 font-body text-xs text-muted">
                Belum ada catatan progres peserta di Firestore.
              </p>
            ) : (
              <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
                {progressList.map((p) => (
                  <div
                    key={p.uid}
                    className="rounded-xl border border-ink/10 bg-paper p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-body text-xs font-bold text-ink">
                        {p.userName}
                      </span>
                      <span className="font-mono text-xs font-semibold text-forest-dark">
                        {p.passedLessonIds.length} Lulus ·{" "}
                        {p.earnedBadgeIds.length} Badge
                      </span>
                    </div>
                    <p className="truncate font-body text-[11px] text-muted">
                      {p.userEmail} · UID: {p.uid}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <h3 className="font-display text-base font-bold text-ink">
              Riwayat Nilai Kuis ({quizStates.length})
            </h3>
            {quizStates.length === 0 ? (
              <p className="mt-3 font-body text-xs text-muted">
                Belum ada pengerjaan kuis yang tercatat.
              </p>
            ) : (
              <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
                {quizStates.map((qs) => (
                  <div
                    key={qs.id}
                    className="rounded-xl border border-ink/10 bg-paper p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-body text-xs font-bold text-ink">
                        {qs.userName} · {qs.lessonId}
                      </span>
                      <span
                        className={`font-mono text-xs font-bold ${
                          qs.passedOnce ? "text-forest" : "text-brass"
                        }`}
                      >
                        Terbaik: {qs.bestScore}/100 ({qs.attemptCount}x)
                      </span>
                    </div>
                    <p className="truncate font-body text-[11px] text-muted">
                      {qs.userEmail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: BADGE */}
      {tab === "badge" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <h3 className="font-display text-base font-bold text-ink">
              Daftar Badge ({badges.length})
            </h3>
            <div className="mt-3 space-y-2">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-ink/10 bg-paper p-3"
                >
                  <div>
                    <p className="font-body text-xs font-bold text-ink">
                      {b.title}
                    </p>
                    <p className="mt-0.5 font-body text-[11px] text-muted">
                      {b.description}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-forest-dark">
                      Prasyarat: {b.requiredLessonIds.length} materi ·{" "}
                      {b.isActive ? "Aktif" : "Nonaktif"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBadgeId(b.id);
                        setBadgeIdInput(b.id);
                        setBadgeTitle(b.title);
                        setBadgeDesc(b.description);
                        setBadgeIcon(b.iconKey);
                        setBadgeTrackId(b.trackId);
                        setBadgeReqLessons(b.requiredLessonIds);
                        setBadgeActive(b.isActive);
                      }}
                      className="rounded-lg border border-ink/15 bg-surface p-1.5 text-ink"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void hapusBadgeAdmin(b.id).then(muatSemuaAdmin)}
                      className="rounded-lg border border-ink/15 bg-surface p-1.5 text-muted hover:text-ledger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <h3 className="font-display text-base font-bold text-ink">
              {editingBadgeId ? `Edit Badge (${editingBadgeId})` : "Tambah Badge Baru"}
            </h3>
            <form onSubmit={handleSimpanBadge} className="mt-3 space-y-3">
              {!editingBadgeId && (
                <input
                  type="text"
                  value={badgeIdInput}
                  onChange={(e) => setBadgeIdInput(e.target.value)}
                  placeholder="ID Badge"
                  className="app-input text-xs"
                />
              )}
              <input
                type="text"
                required
                value={badgeTitle}
                onChange={(e) => setBadgeTitle(e.target.value)}
                placeholder="Nama Badge"
                className="app-input text-xs"
              />
              <textarea
                rows={2}
                value={badgeDesc}
                onChange={(e) => setBadgeDesc(e.target.value)}
                placeholder="Deskripsi pencapaian badge"
                className="app-input text-xs"
              />
              <div>
                <p className="font-body text-xs font-semibold text-ink">
                  Pilih Materi Prasyarat Lulus ({badgeReqLessons.length} dipilih):
                </p>
                <div className="mt-1.5 max-h-44 space-y-1 overflow-y-auto rounded-xl border border-ink/10 bg-paper p-2.5">
                  {lessons.map((l) => {
                    const checked = badgeReqLessons.includes(l.id);
                    return (
                      <label
                        key={l.id}
                        className="flex items-center gap-2 font-body text-xs text-ink"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setBadgeReqLessons((prev) =>
                              e.target.checked
                                ? [...prev, l.id]
                                : prev.filter((id) => id !== l.id)
                            )
                          }
                          className="accent-forest"
                        />
                        <span className="truncate">
                          {l.order}. {l.title}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 font-body text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={badgeActive}
                    onChange={(e) => setBadgeActive(e.target.checked)}
                    className="accent-forest"
                  />
                  <span>Badge Aktif</span>
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Simpan Badge</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 5: SERTIFIKAT */}
      {tab === "sertifikat" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <h3 className="font-display text-base font-bold text-ink">
              Daftar Sertifikat Terbit ({certificates.length})
            </h3>
            {certificates.length === 0 ? (
              <p className="mt-3 font-body text-xs text-muted">
                Belum ada sertifikat peserta yang diterbitkan.
              </p>
            ) : (
              <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
                {certificates.map((cert) => (
                  <div
                    key={cert.certNumber}
                    className="rounded-xl border border-ink/10 bg-paper p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/academy/sertifikat/${cert.certNumber}`}
                          className="truncate font-body text-xs font-bold text-forest hover:underline"
                        >
                          {cert.certNumber} · {cert.recipientName}
                        </Link>
                        <p className="truncate font-body text-[11px] text-ink">
                          {cert.programTitle}
                        </p>
                        <p className="truncate font-mono text-[10px] text-muted">
                          {cert.recipientEmail} ·{" "}
                          {cert.isRevoked ? "DICABUT" : "AKTIF"}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void ubahStatusSertifikatAdmin(
                            cert,
                            !cert.isRevoked
                          ).then(muatSemuaAdmin)
                        }
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 font-body text-[11px] font-semibold ${
                          cert.isRevoked
                            ? "border-forest/30 bg-forest-soft text-forest-dark"
                            : "border-ledger/25 bg-surface text-ledger"
                        }`}
                      >
                        {cert.isRevoked ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Aktifkan</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Cabut</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
            <h3 className="font-display text-base font-bold text-ink">
              Terbitkan Sertifikat Manual (Admin)
            </h3>
            <form
              onSubmit={handleTerbitkanSertifikatManual}
              className="mt-3 space-y-3"
            >
              <input
                type="text"
                required
                value={certUid}
                onChange={(e) => setCertUid(e.target.value)}
                placeholder="UID Firebase Peserta"
                className="app-input text-xs"
              />
              <input
                type="text"
                required
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Nama Penerima di Sertifikat"
                className="app-input text-xs"
              />
              <input
                type="email"
                required
                value={certEmail}
                onChange={(e) => setCertEmail(e.target.value)}
                placeholder="Email Peserta"
                className="app-input text-xs"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={certProgramType}
                  onChange={(e) => {
                    const nextType = e.target.value as "modul" | "jalur";
                    setCertProgramType(nextType);
                    setCertProgramId(
                      nextType === "modul"
                        ? modules[0]?.id ?? ""
                        : tracks[0]?.id ?? ""
                    );
                  }}
                  className="app-input text-xs"
                >
                  <option value="jalur">Sertifikat Jalur</option>
                  <option value="modul">Sertifikat Modul</option>
                </select>
                <select
                  value={certProgramId}
                  onChange={(e) => setCertProgramId(e.target.value)}
                  className="app-input text-xs"
                >
                  {(certProgramType === "modul" ? modules : tracks).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
              >
                <Award className="h-4 w-4" />
                <span>Terbitkan Sertifikat</span>
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
