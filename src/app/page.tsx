import React from "react";
import { prisma } from "@/lib/prisma";
import { formatVietnameseDate } from "@/lib/utils";
import { DashboardClient, type DashboardData } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    tutor,
    studentCount,
    attentionStudents,
    lessons,
    questionCount,
    verifiedQuestionCount,
    examCount,
    exerciseSetCount,
    schedules,
    assessments,
    draftExerciseSets,
  ] = await Promise.all([
    prisma.user.findFirst(),
    prisma.student.count(),
    prisma.student.findMany({
      where: { needsAttention: true },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    prisma.lesson.findMany({
      include: {
        chapter: {
          include: { semester: true },
        },
      },
      orderBy: [{ chapter: { orderIndex: "asc" } }, { orderIndex: "asc" }],
    }),
    prisma.question.count(),
    prisma.question.count({ where: { isVerified: true } }),
    prisma.exam.count(),
    prisma.exerciseSet.count(),
    prisma.studySchedule.findMany({
      where: { status: "UPCOMING" },
      include: {
        student: { select: { fullName: true, className: true } },
        lesson: { select: { id: true, lessonNumber: true, title: true } },
      },
      orderBy: [{ scheduledDate: "asc" }, { startTime: "asc" }],
      take: 5,
    }),
    prisma.studentAssessment.findMany({
      include: {
        chapter: { select: { romanNumber: true } },
      },
    }),
    prisma.exerciseSet.findMany({
      where: { status: "DRAFT" },
      include: { _count: { select: { questions: true } } },
      take: 3,
    }),
  ]);

  const officialLessons = lessons.filter((l) => l.lessonKind === "OFFICIAL");
  const readyLessonsCount = officialLessons.filter((l) => l.status === "READY").length;

  const upcomingPrepLessons = lessons
    .filter((l) => l.lessonKind === "OFFICIAL" && l.status !== "READY")
    .slice(0, 3)
    .map((l) => ({
      id: l.id,
      lessonNumber: l.lessonNumber,
      title: l.title,
      status: l.status,
      semesterName: l.chapter.semester.name,
      chapterRoman: l.chapter.romanNumber,
    }));

  const chapterMap = new Map<string, { name: string; total: number; count: number }>();
  for (const a of assessments) {
    if (!a.chapter) continue;
    const key = `Chương ${a.chapter.romanNumber}`;
    const prev = chapterMap.get(key) ?? { name: key, total: 0, count: 0 };
    prev.total += a.score;
    prev.count += 1;
    chapterMap.set(key, prev);
  }

  const data: DashboardData = {
    dateLabel: formatVietnameseDate(new Date()),
    tutorName: tutor?.displayName ?? "cô Mai",
    stats: {
      studentCount,
      readyLessonsCount,
      totalOfficialLessons: officialLessons.length,
      remainingLessonsCount: officialLessons.length - readyLessonsCount,
      questionCount,
      verifiedQuestionCount,
      examCount,
      exerciseSetCount,
    },
    schedules: schedules.map((s) => ({
      id: s.id,
      title: s.title,
      startTime: s.startTime,
      durationMinutes: s.durationMinutes,
      accentColor: s.accentColor,
      student: s.student,
      lesson: s.lesson,
    })),
    attentionStudents: attentionStudents.map((st) => ({
      id: st.id,
      fullName: st.fullName,
      className: st.className,
      attentionTag: st.attentionTag,
      attentionNote: st.attentionNote,
    })),
    upcomingPrepLessons,
    draftExerciseSets: draftExerciseSets.map((set) => ({
      id: set.id,
      title: set.title,
      estimatedMinutes: set.estimatedMinutes,
      questionCount: set._count.questions,
    })),
    chapterScores: Array.from(chapterMap.values()).map((c) => ({
      chapter: c.name,
      avgScore: Number((c.total / c.count).toFixed(1)),
    })),
  };

  return <DashboardClient data={data} />;
}
