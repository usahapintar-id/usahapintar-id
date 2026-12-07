"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  ExternalLink,
  GraduationCap,
  Lock,
  LogIn,
  Shield,
  Sliders,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";
import {
  bolehAksesMateri,
  hitungProgresJalur,
  hitungProgresModul,
  muatKatalogAcademy,
  muatProgresUserAcademy,
  type AcademyBadge,
  type AcademyCertificate,
  type AcademyLesson,
  type AcademyModule,
  type AcademyQuizState,
  type AcademyTrack,
  type AcademyUserProgress,
} from "@/lib/academy";

export default function AcademyHubClient() {
  const {
    user,
    effectivePlan,
    isAdmin,
    authReady,
    authBusy,
    loginDenganGoogle,
  } = useFirebaseAuth();

  const [loadingKatalog, setLoadingKatalog] = useState(true);
  const [errorKatalog, setErrorKatalog] = useState<string | null>(null);
  const [tracks, setTracks] = useState<AcademyTrack[]>([]);
  const [modules, setModules] = useState<AcademyModule[]>([]);
  const [lessons, setLessons] = useState<AcademyLesson[]>([]);
  const [badges, setBadges] = useState<AcademyBadge[]>([]);

  const [progress, setProgress] = useState<AcademyUserProgress | null>(null);
  const [quizStates, setQuizStates] = useState<Record<string, AcademyQuizState>>({});
  const [certificates, setCertificates] = useState<AcademyCertificate[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string>("");

  const muatSemua = useCallback(async () => {
    setLoadingKatalog(true);
    setErrorKatalog(null);
    try {
      const kat = await muatKatalogAcademy(false);
      setTracks(kat.tracks);
      setModules(kat.modules);
      setLessons(kat.lessons);
      setBadges(kat.badges);
      if (kat.tracks.length > 0) {
        setSelectedTrackId((prev) =>
          prev && kat.tracks.some((t) => t.id === prev) ? prev : kat.tracks[0].id
        );
      }
    } catch (err) {
      setErrorKatalog(
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar materi CuanKit Academy."
      );
    } finally {
      setLoadingKatalog(false);
    }
  }, []);

  useEffect(() => {
    void muatSemua();
  }, [muatSemua]);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setProgress(null);
      setQuizStates({});
      setCertificates([]);
      return;
    }

    let cancelled = false;
    muatProgresUserAcademy(user.uid)
      .then((res) => {
        if (cancelled) return;
        setProgress(res.progress);
        setQuizStates(res.quizStates);
        setCertificates(res.certificates);
      })
      .catch(() => {
        if (cancelled) return;
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const passedIds = useMemo(
    () => progress?.passedLessonIds ?? [],
    [progress]
  );
  const completedIds = useMemo(
    () => progress?.completedLessonIds ?? [],
    [progress]
  );
  const earnedBadgeIds = useMemo(
    () => progress?.earnedBadgeIds ?? [],
    [progress]
  );

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === selectedTrackId) ?? tracks[0] ?? null,
    [tracks, selectedTrackId]
  );

  const modulesInActiveTrack = useMemo(
    () =>
      activeTrack
        ? modules
            .filter((m) => m.trackId === activeTrack.id)
            .sort((a, b) => a.order - b.order)
        : [],
    [modules, activeTrack]
  );

  const totalPassed = passedIds.length;
  const totalLessons = lessons.length;

  return (
    <div className="space-y-6">
      {/* Hero CuanKit Academy */}
      <section className="rounded-2xl border border-ink/10 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-forest">
              <GraduationCap className="h-4 w-4" />
              <span>CuanKit Academy · Microlearning UMKM</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Belajar Usaha, Selangkah Lebih Maju.
            </h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted">
              Pusat pembelajaran praktis bagi calon wirausaha dan pelaku UMKM
              untuk memahami, memulai, mengelola, serta mengembangkan usaha
              secara bertahap lewat materi singkat 3–5 menit, ilustrasi, contoh
              kasus, kuis, badge pencapaian, dan sertifikat penyelesaian.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin/academy"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-forest/30 bg-forest-soft px-4 py-2 font-body text-xs font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
              >
                <Sliders className="h-4 w-4" />
                <span>Kelola Admin Academy</span>
              </Link>
            )}
            {!user && (
              <button
                type="button"
                onClick={() => void loginDenganGoogle()}
                disabled={authBusy}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                <span>
                  {authBusy ? "Menghubungkan..." : "Masuk Google Simpan Progres"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Ringkasan Progres Belajar */}
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
            <p className="font-body text-[11px] font-semibold text-muted">
              Status Akses
            </p>
            <p className="mt-1 font-display text-base font-bold text-ink">
              {isAdmin
                ? "Admin Academy"
                : effectivePlan === "premium"
                ? "CuanKit Pro"
                : "Gratis"}
            </p>
            <p className="mt-0.5 font-body text-[11px] text-muted">
              {effectivePlan === "premium" || isAdmin
                ? "Semua materi dasar & lanjutan terbuka"
                : "Materi dasar terbuka · Lanjutan Pro"}
            </p>
          </div>

          <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
            <p className="font-body text-[11px] font-semibold text-muted">
              Kuis Lulus (≥70)
            </p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-forest-dark">
              {totalPassed}/{totalLessons || 14}
            </p>
            <p className="mt-0.5 font-body text-[11px] text-muted">
              {completedIds.length} materi dibaca
            </p>
          </div>

          <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
            <p className="font-body text-[11px] font-semibold text-muted">
              Badge Diraih
            </p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
              {earnedBadgeIds.length}/{badges.length || 10}
            </p>
            <p className="mt-0.5 font-body text-[11px] text-muted">
              Otomatis terbuka saat kuis materi lulus
            </p>
          </div>

          <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
            <p className="font-body text-[11px] font-semibold text-muted">
              Sertifikat Aktif
            </p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
              {certificates.filter((c) => !c.isRevoked).length}
            </p>
            <p className="mt-0.5 font-body text-[11px] text-muted">
              Dilengkapi nomor &amp; QR verifikasi
            </p>
          </div>
        </div>
      </section>

      {errorKatalog && (
        <div
          role="alert"
          className="rounded-2xl border border-ledger/20 bg-ledger/5 p-4 font-body text-xs font-medium text-ledger"
        >
          {errorKatalog}
        </div>
      )}

      {loadingKatalog ? (
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-2xl bg-paperDark" />
          <div className="h-64 animate-pulse rounded-2xl bg-paperDark" />
        </div>
      ) : tracks.length === 0 ? (
        <section className="rounded-2xl border border-ink/10 bg-surface p-6 text-center shadow-card sm:p-10">
          <BookOpen className="mx-auto h-9 w-9 text-muted" />
          <h3 className="mt-3 font-display text-lg font-bold text-ink">
            Kurikulum CuanKit Academy Belum Dipublikasikan
          </h3>
          <p className="mx-auto mt-1.5 max-w-md font-body text-xs leading-relaxed text-muted">
            Admin CuanKit dapat mempublikasikan kurikulum awal 2 jalur (14 materi)
            atau menambahkan modul baru melalui Panel Admin Academy.
          </p>
          {isAdmin && (
            <div className="mt-5">
              <Link
                href="/admin/academy"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-dark px-5 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest"
              >
                <Sliders className="h-4 w-4" />
                <span>Buka Panel Admin Academy</span>
              </Link>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Pilihan Jalur Pembelajaran */}
          <section aria-label="Jalur Pembelajaran CuanKit Academy">
            <div className="grid gap-4 md:grid-cols-2">
              {tracks.map((track) => {
                const prog = hitungProgresJalur(track, passedIds);
                const selected = activeTrack?.id === track.id;
                const trackCert = certificates.find(
                  (c) =>
                    !c.isRevoked &&
                    c.programType === "jalur" &&
                    c.programId === track.id
                );

                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedTrackId(track.id)}
                    className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
                      selected
                        ? "border-forest bg-forest-soft/45 shadow-card-hover"
                        : "border-ink/10 bg-surface shadow-card hover:border-forest/35"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
                          Jalur {track.order} · {track.targetAudience}
                        </span>
                        <span className="font-mono text-xs font-bold tabular-nums text-forest-dark">
                          {prog.selesai}/{prog.total} Lulus
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                        {track.title}
                      </h3>
                      <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                        {track.description}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-paperDark">
                        <div
                          className="h-full rounded-full bg-forest transition-all duration-300"
                          style={{ width: `${prog.persen}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between font-body text-[11px]">
                        <span className="text-muted">
                          Progres jalur: <strong className="text-ink">{prog.persen}%</strong>
                        </span>
                        {trackCert ? (
                          <span className="font-semibold text-forest-dark">
                            Sertifikat Terbit ✓
                          </span>
                        ) : (
                          <span className="font-medium text-forest">
                            {selected ? "Sedang ditampilkan" : "Pilih jalur"}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Daftar Modul & Materi pada Jalur Aktif */}
          {activeTrack && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Kurikulum Jalur {activeTrack.title}
                  </h3>
                  <p className="font-body text-xs text-muted">
                    {activeTrack.subtitle}
                  </p>
                </div>

                {certificates
                  .filter(
                    (c) =>
                      !c.isRevoked &&
                      c.programType === "jalur" &&
                      c.programId === activeTrack.id
                  )
                  .map((cert) => (
                    <Link
                      key={cert.certNumber}
                      href={`/academy/sertifikat/${cert.certNumber}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-forest-dark px-4 py-2 font-body text-xs font-semibold text-white transition hover:bg-forest"
                    >
                      <Award className="h-4 w-4" />
                      <span>Lihat Sertifikat Jalur</span>
                    </Link>
                  ))}
              </div>

              {modulesInActiveTrack.map((mod) => {
                const modLessons = lessons
                  .filter((l) => l.moduleId === mod.id)
                  .sort((a, b) => a.order - b.order);
                const progMod = hitungProgresModul(mod, passedIds);
                const modCert = certificates.find(
                  (c) =>
                    !c.isRevoked &&
                    c.programType === "modul" &&
                    c.programId === mod.id
                );

                return (
                  <div
                    key={mod.id}
                    className="overflow-hidden rounded-2xl border border-ink/10 bg-surface shadow-card"
                  >
                    <div className="border-b border-ink/10 bg-paper px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h4 className="font-display text-base font-bold text-ink">
                            {mod.title}
                          </h4>
                          <p className="mt-1 font-body text-xs text-muted">
                            {mod.description}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold tabular-nums text-forest-dark">
                            {progMod.selesai}/{progMod.total} Lulus ({progMod.persen}%)
                          </span>
                          {modCert && (
                            <Link
                              href={`/academy/sertifikat/${modCert.certNumber}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-forest-soft px-2.5 py-1 font-body text-[11px] font-semibold text-forest-dark transition hover:bg-forest hover:text-white"
                            >
                              <Award className="h-3.5 w-3.5" />
                              <span>Sertifikat Modul</span>
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-paperDark">
                        <div
                          className="h-full rounded-full bg-forest transition-all duration-300"
                          style={{ width: `${progMod.persen}%` }}
                        />
                      </div>
                    </div>

                    <div className="divide-y divide-ink/10">
                      {modLessons.map((lesson, idx) => {
                        const dapatAkses = bolehAksesMateri(
                          lesson.tier,
                          effectivePlan,
                          isAdmin
                        );
                        const sudahLulus = passedIds.includes(lesson.id);
                        const sudahBaca = completedIds.includes(lesson.id);
                        const stateKuis = quizStates[lesson.id];

                        return (
                          <Link
                            key={lesson.id}
                            href={`/academy/belajar/${lesson.id}`}
                            className="group flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-paper/70 sm:flex-row sm:items-center"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <span
                                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                                  sudahLulus
                                    ? "bg-forest-soft text-forest-dark"
                                    : !dapatAkses
                                    ? "bg-brass-soft text-brass"
                                    : "bg-paperDark text-ink"
                                }`}
                              >
                                {sudahLulus ? (
                                  <CheckCircle2 className="h-4 w-4 text-forest" />
                                ) : !dapatAkses ? (
                                  <Lock className="h-3.5 w-3.5 text-brass" />
                                ) : (
                                  idx + 1
                                )}
                              </span>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-body text-sm font-semibold text-ink group-hover:text-forest">
                                    {lesson.title}
                                  </p>
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                      lesson.tier === "pro"
                                        ? "bg-brass-soft text-brass"
                                        : "bg-forest-soft text-forest-dark"
                                    }`}
                                  >
                                    {lesson.tier === "pro" ? (
                                      <>
                                        <Crown className="h-3 w-3" />
                                        <span>Pro</span>
                                      </>
                                    ) : (
                                      <span>Gratis</span>
                                    )}
                                  </span>
                                </div>
                                <p className="mt-1 font-body text-xs leading-relaxed text-muted">
                                  {lesson.summary}
                                </p>
                                <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{lesson.durationMinutes} mnt baca</span>
                                  </span>
                                  {stateKuis ? (
                                    <span
                                      className={
                                        stateKuis.passedOnce
                                          ? "font-semibold text-forest-dark"
                                          : "text-brass"
                                      }
                                    >
                                      Nilai terbaik: {stateKuis.bestScore}
                                    </span>
                                  ) : sudahBaca ? (
                                    <span className="text-ink">Sudah dibaca</span>
                                  ) : null}
                                  {lesson.toolLabel && (
                                    <span className="inline-flex items-center gap-1 text-forest">
                                      <ExternalLink className="h-3 w-3" />
                                      <span>{lesson.toolLabel}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1.5 self-start font-body text-xs font-semibold text-forest sm:self-center">
                              <span>
                                {!dapatAkses
                                  ? "Khusus Pro"
                                  : sudahLulus
                                  ? "Ulangi / Tinjau"
                                  : "Mulai Belajar"}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* Badge Pencapaian & Sertifikat Saya */}
          <section className="grid gap-5 lg:grid-cols-2">
            {/* Badge */}
            <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-brass" />
                  <h3 className="font-display text-base font-bold text-ink">
                    Badge Pencapaian
                  </h3>
                </div>
                <span className="font-mono text-xs text-muted">
                  {earnedBadgeIds.length}/{badges.length}
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {badges.map((badge) => {
                  const unlocked = earnedBadgeIds.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`rounded-xl border p-3.5 ${
                        unlocked
                          ? "border-forest/30 bg-forest-soft/50"
                          : "border-ink/10 bg-paper opacity-75"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {badge.iconKey === "trophy" ? (
                          <Trophy
                            className={`h-4 w-4 shrink-0 ${
                              unlocked ? "text-brass" : "text-muted"
                            }`}
                          />
                        ) : badge.iconKey === "award" ? (
                          <Award
                            className={`h-4 w-4 shrink-0 ${
                              unlocked ? "text-forest" : "text-muted"
                            }`}
                          />
                        ) : badge.iconKey === "shield" ? (
                          <Shield
                            className={`h-4 w-4 shrink-0 ${
                              unlocked ? "text-forest" : "text-muted"
                            }`}
                          />
                        ) : badge.iconKey === "compass" ? (
                          <Compass
                            className={`h-4 w-4 shrink-0 ${
                              unlocked ? "text-forest" : "text-muted"
                            }`}
                          />
                        ) : (
                          <Sparkles
                            className={`h-4 w-4 shrink-0 ${
                              unlocked ? "text-forest" : "text-muted"
                            }`}
                          />
                        )}
                        <p className="font-body text-xs font-bold text-ink">
                          {badge.title}
                        </p>
                      </div>
                      <p className="mt-1.5 font-body text-[11px] leading-relaxed text-muted">
                        {badge.description}
                      </p>
                      <p className="mt-2 font-mono text-[10px] font-semibold uppercase text-forest-dark">
                        {unlocked
                          ? "Diraih ✓"
                          : `Lulus ${badge.requiredLessonIds.length} materi`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sertifikat */}
            <div className="rounded-2xl border border-ink/10 bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-3">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-forest" />
                  <h3 className="font-display text-base font-bold text-ink">
                    Sertifikat Penyelesaian
                  </h3>
                </div>
                <span className="font-mono text-xs text-muted">
                  {certificates.length}
                </span>
              </div>

              {certificates.length === 0 ? (
                <div className="mt-4 rounded-xl border border-ink/10 bg-paper p-4">
                  <p className="font-body text-xs leading-relaxed text-muted">
                    {user
                      ? "Selesaikan seluruh 7 materi dan lulus kuis (nilai minimal 70) pada satu jalur pembelajaran untuk membuka sertifikat penyelesaian CuanKit Academy secara otomatis."
                      : "Masuk dengan akun Google untuk menyimpan hasil kuis, badge, dan menerbitkan sertifikat penyelesaian."}
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {certificates.map((cert) => (
                    <Link
                      key={cert.certNumber}
                      href={`/academy/sertifikat/${cert.certNumber}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper px-4 py-3 transition hover:border-forest/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-body text-xs font-bold text-ink">
                          {cert.programTitle}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          No: {cert.certNumber} ·{" "}
                          {cert.isRevoked ? "Dicabut" : "Terverifikasi"}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-body text-xs font-semibold text-forest">
                        <span>Buka</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              <p className="mt-4 font-body text-[11px] leading-relaxed text-muted">
                Catatan: Sertifikat CuanKit Academy merupakan bukti penyelesaian
                pembelajaran internal, bukan sertifikasi kompetensi resmi.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
