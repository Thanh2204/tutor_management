import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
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
      take: 5,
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
      take: 6,
    }),
    prisma.studentAssessment.findMany({
      include: {
        chapter: { select: { romanNumber: true, title: true } },
        student: { select: { fullName: true } },
      },
      orderBy: { assessmentDate: "asc" },
    }),
    prisma.exerciseSet.findMany({
      where: { status: "DRAFT" },
      include: { _count: { select: { questions: true } } },
      take: 3,
    }),
  ]);

  const officialLessons = lessons.filter((l) => l.lessonKind === "OFFICIAL");
  const readyLessonsCount = officialLessons.filter((l) => l.status === "READY").length;
  const remainingLessonsCount = officialLessons.length - readyLessonsCount;

  const upcomingPrepLessons = lessons
    .filter((l) => l.lessonKind === "OFFICIAL" && l.status !== "READY")
    .slice(0, 3);

  // Tổng hợp điểm trung bình theo chương cho biểu đồ Recharts
  const chapterMap = new Map<string, { name: string; total: number; count: number }>();
  for (const a of assessments) {
    if (!a.chapter) continue;
    const key = `Chương ${a.chapter.romanNumber}`;
    const prev = chapterMap.get(key) ?? { name: key, total: 0, count: 0 };
    prev.total += a.score;
    prev.count += 1;
    chapterMap.set(key, prev);
  }
  const chapterScores = Array.from(chapterMap.values()).map((c) => ({
    chapter: c.name,
    avgScore: Number((c.total / c.count).toFixed(1)),
  }));

  return NextResponse.json({
    tutorName: tutor?.displayName ?? "cô Mai",
    stats: {
      studentCount,
      readyLessonsCount,
      totalOfficialLessons: officialLessons.length,
      remainingLessonsCount,
      questionCount,
      verifiedQuestionCount,
      examCount,
      exerciseSetCount,
    },
    schedules,
    attentionStudents,
    upcomingPrepLessons,
    draftExerciseSets,
    chapterScores,
  });
}
