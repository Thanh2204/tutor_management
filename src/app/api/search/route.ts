import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";

  const [lessons, students, questions] = await Promise.all([
    prisma.lesson.findMany({
      where: q
        ? {
            OR: [
              { title: { contains: q } },
              { code: { contains: q } },
              { lessonNumber: { contains: q } },
              { summary: { contains: q } },
            ],
          }
        : undefined,
      include: { chapter: { select: { title: true, romanNumber: true } } },
      take: 6,
      orderBy: [{ chapter: { orderIndex: "asc" } }, { orderIndex: "asc" }],
    }),
    prisma.student.findMany({
      where: q
        ? {
            OR: [
              { fullName: { contains: q } },
              { className: { contains: q } },
              { attentionTag: { contains: q } },
            ],
          }
        : undefined,
      take: 4,
      orderBy: { fullName: "asc" },
    }),
    prisma.question.findMany({
      where: q
        ? {
            OR: [
              { content: { contains: q } },
              { code: { contains: q } },
            ],
          }
        : undefined,
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    lessons: lessons.map((l) => ({
      id: l.id,
      code: l.code,
      lessonNumber: l.lessonNumber,
      title: l.title,
      chapterTitle: `Chương ${l.chapter.romanNumber}: ${l.chapter.title}`,
    })),
    students: students.map((s) => ({
      id: s.id,
      fullName: s.fullName,
      className: s.className,
      currentLevel: s.currentLevel,
    })),
    questions: questions.map((item) => ({
      id: item.id,
      code: item.code,
      content: item.content,
      difficulty: item.difficulty,
    })),
  });
}
