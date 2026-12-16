import React from "react";
import { prisma } from "@/lib/prisma";
import {
  QuestionBankClient,
  type ChapterOptionItem,
  type LessonOptionItem,
} from "@/components/questions/QuestionBankClient";

export const dynamic = "force-dynamic";

export default async function NganHangBaiTapPage() {
  const [questions, rawChapters, rawLessons] = await Promise.all([
    prisma.question.findMany({
      include: {
        lesson: {
          select: {
            id: true,
            code: true,
            lessonNumber: true,
            title: true,
            chapter: {
              select: {
                id: true,
                romanNumber: true,
                title: true,
                semesterId: true,
                semester: { select: { name: true } },
              },
            },
          },
        },
        mathType: { select: { id: true, name: true } },
        answers: { orderBy: { orderIndex: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.chapter.findMany({
      include: { semester: { select: { name: true, orderIndex: true } } },
      orderBy: [{ semester: { orderIndex: "asc" } }, { orderIndex: "asc" }],
    }),
    prisma.lesson.findMany({
      include: {
        chapter: { select: { id: true, romanNumber: true, orderIndex: true, semester: { select: { orderIndex: true } } } },
        mathTypes: { select: { id: true, name: true }, orderBy: { orderIndex: "asc" } },
      },
      orderBy: [
        { chapter: { semester: { orderIndex: "asc" } } },
        { chapter: { orderIndex: "asc" } },
        { orderIndex: "asc" },
      ],
    }),
  ]);

  const chapters: ChapterOptionItem[] = rawChapters.map((c) => ({
    id: c.id,
    romanNumber: c.romanNumber,
    title: c.title,
    semesterName: c.semester.name,
  }));

  const lessons: LessonOptionItem[] = rawLessons.map((l) => ({
    id: l.id,
    code: l.code,
    lessonNumber: l.lessonNumber,
    title: l.title,
    chapterId: l.chapterId,
    chapterRoman: `Chương ${l.chapter.romanNumber}`,
    mathTypes: l.mathTypes,
  }));

  return (
    <QuestionBankClient
      initialQuestions={questions}
      chapters={chapters}
      lessons={lessons}
    />
  );
}
