"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  LogIn,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import AcademyIllustration from "@/components/AcademyIllustration";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import ProFeatureGate from "@/components/ProFeatureGate";
import {
  bolehAksesMateri,
  kirimJawabanKuis,
  muatIsiMateriDanKuis,
  muatKatalogAcademy,
  muatProgresUserAcademy,
  nilaiKuisAcademy,
  tandaiMateriSelesaiBaca,
  type AcademyBadge,
  type AcademyCertificate,
  type AcademyLesson,
  type AcademyLessonContent,
  type AcademyModule,
  type AcademyQuiz,
  type AcademyQuizState,
  type AcademyTrack,
  type AcademyUserProgress,
  type HasilEvaluasiKuis,
} from "@/lib/academy";

function formatPesanErrorAcademy(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    const raw = err.message.trim();
    if (raw.startsWith("{")) {
      try {
        const parsed = JSON.parse(raw) as { error?: string };
        const pesan = (parsed.error || "").toLowerCase();
        if (
          pesan.includes("permission-denied") ||
          pesan.includes("missing or insufficient permissions")
        ) {
          return "Akses ke server ditolak (permission-denied). Pastikan Anda login dengan akun Google terverifikasi dan memiliki hak akses materi ini.";
        }
        return fallback;
      } catch {
        return fallback;
      }
    }
    if (
      raw.toLowerCase().includes("permission-denied") ||
      raw.toLowerCase().includes("missing or insufficient permissions")
    ) {
      return "Akses ke server ditolak (permission-denied). Pastikan Anda login dengan akun Google terverifikasi dan memiliki hak akses materi ini.";
    }
    return raw || fallback;
  }
  return fallback;
}

export default function AcademyLessonClient({ lessonId }: { lessonId: string }) {
  const {
    user,
    profile,
    effectivePlan,
    isAdmin,
    authReady,
    profileLoading,
    authBusy,
    loginDenganGoogle,
  } = useFirebaseAuth();

  const [loadingOutline, setLoadingOutline] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [proDitolakServer, setProDitolakServer] = useState(false);

  const [tracks, setTracks] = useState<AcademyTrack[]>([]);
  const [modules, setModules] = useState<AcademyModule[]>([]);
  const [lessons, setLessons] = useState<AcademyLesson[]>([]);
  const [badges, setBadges] = useState<AcademyBadge[]>([]);

  const [content, setContent] = useState<AcademyLessonContent | null>(null);
  const [quiz, setQuiz] = useState<AcademyQuiz | null>(null);

  const [progress, setProgress] = useState<AcademyUserProgress | null>(null);
  const [quizState, setQuizState] = useState<AcademyQuizState | null>(null);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [hasilEvaluasi, setHasilEvaluasi] = useState<HasilEvaluasiKuis | null>(null);
  const [sudahDikirim, setSudahDikirim] = useState(false);
  const [quizBusy, setQuizBusy] = useState(false);
  const [readBusy, setReadBusy] = useState(false);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<AcademyBadge[]>([]);
  const [newlyIssuedCerts, setNewlyIssuedCerts] = useState<AcademyCertificate[]>([]);

  const lesson = useMemo(
    () => lessons.find((l) => l.id === lessonId) ?? null,
    [lessons, lessonId]
  );
  const parentModule = useMemo(
    () => modules.find((m) => m.id === lesson?.moduleId) ?? null,
    [modules, lesson]
  );
  const parentTrack = useMemo(
    () => tracks.find((t) => t.id === lesson?.trackId) ?? null,
    [tracks, lesson]
  );

  const trackLessons = useMemo(
    () =>
      lesson
        ? lessons
            .filter((l) => l.trackId === lesson.trackId)
            .sort((a, b) => a.order - b.order)
        : [],
    [lessons, lesson]
  );

  const currentIdx = trackLessons.findIndex((l) => l.id === lessonId);
  const prevLesson = currentIdx > 0 ? trackLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < trackLessons.length - 1
      ? trackLessons[currentIdx + 1]
      : null;

  useEffect(() => {
    let cancelled = false;
    setLoadingOutline(true);
    setErrorMsg(null);

    muatKatalogAcademy(isAdmin)
      .then((kat) => {
        if (cancelled) return;
        setTracks(kat.tracks);
        setModules(kat.modules);
        setLessons(kat.lessons);
        setBadges(kat.badges);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat data materi."
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingOutline(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const muatProgres = useCallback(async () => {
    if (!authReady || !user || !user.emailVerified) {
      setProgress(null);
      setQuizState(null);
      return;
    }
    try {
      const res = await muatProgresUserAcademy(user.uid);
      setProgress(res.progress);
      setQuizState(res.quizStates[lessonId] ?? null);
    } catch {
      // Abaikan silently saat belum ada progres
    }
  }, [authReady, user, lessonId]);

  useEffect(() => {
    void muatProgres();
  }, [muatProgres]);

  const bolehAkses = lesson
    ? bolehAksesMateri(lesson.tier, effectivePlan, isAdmin)
    : false;

  useEffect(() => {
    if (!authReady || (user && user.emailVerified && profileLoading)) return;
    if (!lesson || !bolehAkses) {
      setContent(null);
      setQuiz(null);
      return;
    }

    let cancelled = false;
    setLoadingDetail(true);
    setProDitolakServer(false);
    setErrorMsg(null);

    muatIsiMateriDanKuis(lesson.id)
      .then((res) => {
        if (cancelled) return;
        setContent(res.content);
        setQuiz(res.quiz);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: unknown }).code)
            : "";
        if (code.includes("permission-denied") && lesson.tier === "pro") {
          setProDitolakServer(true);
        } else {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat isi materi."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, profileLoading, lesson, bolehAkses]);

  if (loadingOutline || !authReady || (user && user.emailVerified && profileLoading)) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl bg-paperDark" />
        <div className="h-72 animate-pulse rounded-2xl bg-paperDark" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-surface p-8 text-center shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Materi Tidak Ditemukan
        </h2>
        <p className="mt-2 font-body text-xs text-muted">
          Materi yang Anda buka belum tersedia atau belum dipublikasikan oleh admin.
        </p>
        <Link
          href="/academy"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke CuanKit Academy</span>
        </Link>
      </div>
    );
  }

  if (!bolehAkses || proDitolakServer) {
    return (
      <div className="space-y-4">
        <Link
          href="/academy"
          className="inline-flex items-center gap-1.5 font-body text-xs font-semibold text-forest hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar Materi Academy</span>
        </Link>
        <ProFeatureGate
          fiturNama={`Materi Pro: ${lesson.title}`}
          fiturDeskripsi={`Materi lanjutan di Jalur ${
            parentTrack?.title || "CuanKit Academy"
          } ini hanya dapat diakses oleh pengguna CuanKit Pro aktif. Upgrade untuk membuka pembahasan lengkap, studi kasus, kuis, badge, dan sertifikat.`}
          icon="barChart"
        />
      </div>
    );
  }

  const sudahBaca = progress?.completedLessonIds.includes(lesson.id) ?? false;
  const sudahLulus = progress?.passedLessonIds.includes(lesson.id) ?? false;

  async function handleTandaiSelesai() {
    if (!lesson) return;
    if (!user || !user.emailVerified) {
      await loginDenganGoogle();
      return;
    }
    setReadBusy(true);
    setErrorMsg(null);
    try {
      const next = await tandaiMateriSelesaiBaca({
        uid: user.uid,
        userEmail: profile?.email || user.email || "pengguna@cuankit.id",
        userName:
          profile?.displayName || user.displayName || "Peserta CuanKit",
        lessonId: lesson.id,
      });
      setProgress(next);
    } catch (err) {
      setErrorMsg(formatPesanErrorAcademy(err, "Gagal menyimpan status selesai membaca."));
    } finally {
      setReadBusy(false);
    }
  }

  async function handleKirimKuis(e: React.FormEvent) {
    e.preventDefault();
    if (!lesson || !quiz) return;
    const total = quiz.questions.length;
    const answersList: number[] = [];
    for (let i = 0; i < total; i++) {
      if (typeof selectedAnswers[i] !== "number") {
        setErrorMsg(`Pilih jawaban untuk soal nomor ${i + 1} terlebih dahulu.`);
        return;
      }
      answersList.push(selectedAnswers[i]);
    }

    setErrorMsg(null);

    if (!user || !user.emailVerified) {
      const lokal = nilaiKuisAcademy(quiz.questions, answersList, quiz.passingScore);
      setHasilEvaluasi(lokal);
      setSudahDikirim(true);
      return;
    }

    setQuizBusy(true);
    try {
      const res = await kirimJawabanKuis({
        uid: user.uid,
        userEmail: profile?.email || user.email || "pengguna@cuankit.id",
        userName:
          profile?.displayName || user.displayName || "Peserta CuanKit",
        lesson,
        quiz,
        answers: answersList,
        tracks,
        modules,
        badges,
      });
      setHasilEvaluasi(res.evaluasi);
      setQuizState(res.quizState);
      if (res.progress) setProgress(res.progress);
      setNewlyEarnedBadges(res.newBadges);
      setNewlyIssuedCerts(res.newCertificates);
      setSudahDikirim(true);
    } catch (err) {
      setErrorMsg(formatPesanErrorAcademy(err, "Gagal menyimpan hasil kuis ke Firestore."));
    } finally {
      setQuizBusy(false);
    }
  }

  function handleUlangiKuis() {
    setSelectedAnswers({});
    setHasilEvaluasi(null);
    setSudahDikirim(false);
    setErrorMsg(null);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Breadcrumb & Header Materi */}
      <div className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link
            href="/academy"
            className="inline-flex items-center gap-1.5 font-body font-semibold text-forest hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>CuanKit Academy</span>
          </Link>
          <span className="font-mono text-[11px] text-muted">
            {parentTrack?.title} · {parentModule?.title}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1 rounded-md bg-forest-soft px-2.5 py-1 font-semibold text-forest-dark">
            {lesson.tier === "pro" ? "Materi Pro" : "Materi Gratis"}
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <Clock className="h-3.5 w-3.5" />
            <span>{lesson.durationMinutes} menit baca</span>
          </span>
          {sudahLulus && (
            <span className="inline-flex items-center gap-1 font-semibold text-forest">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Kuis Lulus ({quizState?.bestScore ?? 100})</span>
            </span>
          )}
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="mt-2 font-body text-sm leading-relaxed text-muted">
          {lesson.summary}
        </p>

        {/* Tujuan Pembelajaran */}
        <div className="mt-5 rounded-xl border border-forest/20 bg-forest-soft/45 p-4">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest-dark">
            Tujuan Pembelajaran
          </p>
          <p className="mt-1 font-body text-sm leading-relaxed text-ink">
            {lesson.objective}
          </p>
        </div>
      </div>

      {loadingDetail ? (
        <div className="h-72 animate-pulse rounded-2xl bg-paperDark" />
      ) : content ? (
        <>
          {/* Ilustrasi Konsep */}
          <AcademyIllustration
            illustrationKey={content.illustrationKey}
            title={content.illustrationTitle}
            caption={content.illustrationCaption}
          />

          {/* Isi Microlearning */}
          <article className="space-y-6 rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
            {content.sections.map((sec, sIdx) => (
              <section
                key={sec.heading + sIdx}
                className={sIdx > 0 ? "border-t border-ink/10 pt-6" : ""}
              >
                <h2 className="font-display text-lg font-bold text-ink">
                  {sec.heading}
                </h2>
                <p className="mt-2 font-body text-sm leading-relaxed text-ink/90">
                  {sec.body}
                </p>
                {sec.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {sec.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 font-body text-sm leading-relaxed text-ink/85"
                      >
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-forest" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Contoh Kasus Ilustrasi */}
            <section className="rounded-2xl border border-brass/25 bg-brass-soft/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-brass">
                  <Lightbulb className="h-4 w-4" />
                  <span>Contoh Kasus Ilustrasi · {content.caseStudy.businessType}</span>
                </span>
                <span className="font-body text-[11px] text-muted">
                  Ilustrasi pembelajaran (bukan tugas proyek)
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-ink">
                {content.caseStudy.title}
              </h3>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-ink/90">
                {content.caseStudy.scenario}
              </p>
              <div className="mt-3 rounded-xl border border-ink/10 bg-surface p-3.5 font-body text-xs leading-relaxed text-ink">
                <strong className="text-forest-dark">Simulasi Angka: </strong>
                {content.caseStudy.calculation}
              </div>
              <p className="mt-3 font-body text-xs font-medium leading-relaxed text-ink">
                <strong>Pelajaran utama: </strong>
                {content.caseStudy.takeaway}
              </p>
            </section>

            {/* Integrasi Tools CuanKit + Tombol Selesai Baca */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {content.toolHref && content.toolLabel && (
                  <Link
                    href={content.toolHref}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{content.toolLabel}</span>
                  </Link>
                )}

                {lesson.id === "kembang-arus-kas-utang-piutang" && (
                  <Link
                    href="/utang-piutang"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 py-2 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Kelola Utang-Piutang CuanKit</span>
                  </Link>
                )}

                <button
                  type="button"
                  disabled={readBusy || sudahBaca}
                  onClick={() => void handleTandaiSelesai()}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 font-body text-xs font-semibold transition ${
                    sudahBaca
                      ? "border-forest/30 bg-forest-soft text-forest-dark"
                      : "border-ink/15 bg-paper text-ink hover:border-forest hover:text-forest"
                  } disabled:opacity-75`}
                >
                  <BookCheck className="h-4 w-4" />
                  <span>
                    {sudahBaca
                      ? "Materi Sudah Dibaca ✓"
                      : readBusy
                      ? "Menyimpan..."
                      : user
                      ? "Tandai Sudah Dibaca"
                      : "Masuk untuk Tandai Selesai"}
                  </span>
                </button>
              </div>
            </div>
          </article>
        </>
      ) : null}

      {/* Kuis Pilihan Ganda */}
      {quiz && (
        <section
          aria-label="Kuis Pemahaman Materi"
          className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
                <HelpCircle className="h-4 w-4" />
                <span>Kuis Pemahaman · Nilai Lulus ≥ {quiz.passingScore}</span>
              </div>
              <h2 className="mt-1 font-display text-lg font-bold text-ink">
                Uji Pemahaman: {lesson.title}
              </h2>
            </div>

            {quizState && (
              <div className="text-right font-mono text-xs">
                <p className="font-semibold text-forest-dark">
                  Nilai Terbaik: {quizState.bestScore}/100
                </p>
                <p className="text-muted">Percobaan: {quizState.attemptCount}x</p>
              </div>
            )}
          </div>

          {!user && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brass/25 bg-brass-soft/45 px-4 py-3">
              <p className="font-body text-xs text-ink">
                Anda dapat mencoba kuis di bawah sekarang. Masuk dengan akun Google
                untuk menyimpan nilai, progres, badge, dan sertifikat Anda.
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void loginDenganGoogle()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-forest-dark px-3 py-1.5 font-body text-xs font-semibold text-white hover:bg-forest"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Masuk Google</span>
              </button>
            </div>
          )}

          <form onSubmit={handleKirimKuis} className="mt-5 space-y-6">
            {quiz.questions.map((q, qIdx) => {
              const dipilih = selectedAnswers[qIdx];
              const benar = hasilEvaluasi?.correctFlags[qIdx];
              return (
                <div
                  key={q.question + qIdx}
                  className="rounded-xl border border-ink/10 bg-paper p-4 sm:p-5"
                >
                  <p className="font-body text-sm font-semibold text-ink">
                    {qIdx + 1}. {q.question}
                  </p>

                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isChecked = dipilih === optIdx;
                      const isCorrectOpt = optIdx === q.correctIndex;
                      let optionStyle =
                        "border-ink/15 bg-surface text-ink hover:border-forest/40";

                      if (sudahDikirim) {
                        if (isCorrectOpt) {
                          optionStyle =
                            "border-forest bg-forest-soft text-forest-dark font-semibold";
                        } else if (isChecked && !isCorrectOpt) {
                          optionStyle =
                            "border-ledger bg-ledger/5 text-ledger font-medium";
                        }
                      } else if (isChecked) {
                        optionStyle =
                          "border-forest bg-forest-soft/70 text-forest-dark font-semibold";
                      }

                      return (
                        <label
                          key={opt + optIdx}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-2.5 font-body text-xs leading-relaxed transition ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={`soal-${qIdx}`}
                            checked={isChecked}
                            disabled={sudahDikirim}
                            onChange={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [qIdx]: optIdx,
                              }))
                            }
                            className="mt-0.5 accent-forest"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>

                  {sudahDikirim && (
                    <div
                      className={`mt-3 rounded-lg border px-3.5 py-2.5 font-body text-xs leading-relaxed ${
                        benar
                          ? "border-forest/25 bg-forest-soft/50 text-forest-dark"
                          : "border-ledger/20 bg-ledger/5 text-ink"
                      }`}
                    >
                      <p className="inline-flex items-center gap-1.5 font-semibold">
                        {benar ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-forest" />
                            <span>Jawaban Benar</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5 text-ledger" />
                            <span>
                              Kurang tepat · Jawaban benar:{" "}
                              {q.options[q.correctIndex]}
                            </span>
                          </>
                        )}
                      </p>
                      <p className="mt-1 text-ink/85">
                        <strong>Pembahasan: </strong>
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-ledger/20 bg-ledger/5 px-4 py-2.5 font-body text-xs font-medium text-ledger"
              >
                {errorMsg}
              </p>
            )}

            {!sudahDikirim ? (
              <button
                type="submit"
                disabled={quizBusy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-forest-dark px-6 py-2.5 font-body text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>{quizBusy ? "Menilai Kuis..." : "Periksa Jawaban Kuis"}</span>
              </button>
            ) : (
              hasilEvaluasi && (
                <div className="space-y-4">
                  <div
                    className={`rounded-2xl border p-5 ${
                      hasilEvaluasi.passed
                        ? "border-forest/30 bg-forest-soft/60"
                        : "border-brass/30 bg-brass-soft/60"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                          Hasil Kuis Anda
                        </p>
                        <p className="mt-1 font-display text-2xl font-bold text-ink">
                          Nilai {hasilEvaluasi.score}/100{" "}
                          <span className="text-base font-medium text-muted">
                            ({hasilEvaluasi.correctCount}/{hasilEvaluasi.totalQuestions}{" "}
                            benar)
                          </span>
                        </p>
                        <p className="mt-1 font-body text-xs text-ink">
                          {hasilEvaluasi.passed
                            ? "Selamat! Anda lulus materi ini (minimal 70). Progres belajar telah dicatat."
                            : "Nilai belum mencapai batas kelulusan 70. Silakan tinjau pembahasan dan ulangi kuis."}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleUlangiKuis}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-4 py-2 font-body text-xs font-semibold text-ink transition hover:border-forest hover:text-forest"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Ulangi Kuis</span>
                      </button>
                    </div>
                  </div>

                  {newlyEarnedBadges.length > 0 && (
                    <div className="rounded-2xl border border-forest/30 bg-surface p-4">
                      <p className="inline-flex items-center gap-1.5 font-body text-xs font-bold text-forest-dark">
                        <Trophy className="h-4 w-4 text-brass" />
                        <span>Badge Baru Diraih!</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {newlyEarnedBadges.map((b) => (
                          <span
                            key={b.id}
                            className="rounded-lg border border-forest/20 bg-forest-soft px-3 py-1.5 font-body text-xs font-semibold text-forest-dark"
                          >
                            {b.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {newlyIssuedCerts.length > 0 && (
                    <div className="rounded-2xl border border-forest/35 bg-forest-soft/50 p-4">
                      <p className="inline-flex items-center gap-1.5 font-body text-xs font-bold text-forest-dark">
                        <Award className="h-4 w-4 text-forest" />
                        <span>Sertifikat Penyelesaian Terbit!</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {newlyIssuedCerts.map((c) => (
                          <Link
                            key={c.certNumber}
                            href={`/academy/sertifikat/${c.certNumber}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white hover:bg-forest"
                          >
                            <span>Buka Sertifikat: {c.programTitle}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </form>
        </section>
      )}

      {/* Navigasi Materi Sebelumnya / Berikutnya */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {prevLesson ? (
          <Link
            href={`/academy/belajar/${prevLesson.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-ink/10 bg-surface px-4 py-2.5 font-body text-xs font-semibold text-ink shadow-card transition hover:border-forest/40 hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Sebelumnya: {prevLesson.title}</span>
          </Link>
        ) : (
          <span />
        )}

        {nextLesson ? (
          <Link
            href={`/academy/belajar/${nextLesson.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-forest-dark px-4 py-2.5 font-body text-xs font-semibold text-white shadow-card transition hover:bg-forest"
          >
            <span>Berikutnya: {nextLesson.title}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            href="/academy"
            className="inline-flex items-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 py-2.5 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
          >
            <span>Lihat Progres di Beranda Academy</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
