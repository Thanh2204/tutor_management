import React from "react";
import { prisma } from "@/lib/prisma";
import {
  KnowledgeWorkspace,
  type FullLessonWorkspace,
  type LessonNavSummary,
} from "@/components/knowledge/KnowledgeWorkspace";

export const dynamic = "force-dynamic";

export default async function KhoKienThucPage({
  searchParams,
}: {
  searchParams: Promise<{ lessonId?: string }>;
}) {
  const sp = await searchParams;
  const lessons = await prisma.lesson.findMany({
    include: {
      chapter: { include: { semester: true } },
      _count: {
        select: {
          knowledgeContents: true,
          mathTypes: true,
          questions: true,
        },
      },
    },
    orderBy: [
      { chapter: { semester: { orderIndex: "asc" } } },
      { chapter: { orderIndex: "asc" } },
      { orderIndex: "asc" },
    ],
  });

  const lessonList: LessonNavSummary[] = lessons.map((l) => ({
    id: l.id,
    code: l.code,
    lessonNumber: l.lessonNumber,
    title: l.title,
    chapterRoman: l.chapter.romanNumber,
    chapterTitle: l.chapter.title,
    semesterName: l.chapter.semester.name,
    knowledgeCount: l._count.knowledgeContents,
    mathTypeCount: l._count.mathTypes,
    questionCount: l._count.questions,
  }));

  // Ưu tiên lessonId từ URL (?lessonId=...), nếu không có thì mở bài mặc định
  const requestedLessonId =
    sp?.lessonId && lessons.some((l) => l.id === sp.lessonId) ? sp.lessonId : null;
  const defaultLessonId =
    requestedLessonId ??
    lessons.find((l) => l.code === "T11-HK1-C1-B04")?.id ??
    lessons[0]?.id;

  let initialLesson: FullLessonWorkspace | null = null;
  if (defaultLessonId) {
    const raw = await prisma.lesson.findUnique({
      where: { id: defaultLessonId },
      include: {
        chapter: { include: { semester: true } },
        knowledgeContents: { orderBy: { orderIndex: "asc" } },
        mathTypes: {
          orderBy: { orderIndex: "asc" },
          include: {
            questions: {
              include: { answers: { orderBy: { orderIndex: "asc" } } },
              orderBy: { createdAt: "asc" },
            },
          },
        },
        questions: {
          include: { answers: { orderBy: { orderIndex: "asc" } } },
          orderBy: { createdAt: "desc" },
        },
        teachingMaterials: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    });
    if (raw) {
      initialLesson = {
        ...raw,
        teachingMaterials: raw.teachingMaterials.map((tm) => ({
          ...tm,
          createdAt: tm.createdAt.toISOString(),
        })),
      };
    }
  }

  return <KnowledgeWorkspace lessonList={lessonList} initialLesson={initialLesson} />;
}
