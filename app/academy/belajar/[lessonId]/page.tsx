import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AcademyLessonClient from "@/components/AcademyLessonClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  title: "Materi Pembelajaran | CuanKit Academy",
  description:
    "Pelajari materi microlearning 3–5 menit, contoh kasus UMKM, tautan tools CuanKit, serta kuis pemahaman di CuanKit Academy.",
});

export default function AcademyLessonPage({
  params,
}: {
  params: { lessonId: string };
}) {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <AcademyLessonClient lessonId={params.lessonId} />
        </div>
      </section>
      <Footer />
    </main>
  );
}
