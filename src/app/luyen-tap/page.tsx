import React from "react";
import { prisma } from "@/lib/prisma";
import {
  PracticeWorkspace,
  type PracticeSetItem,
} from "@/components/practice/PracticeWorkspace";

export const dynamic = "force-dynamic";

export default async function LuyenTapPage() {
  const [sets, chapters, lessons, mathTypes, students] = await Promise.all([
    prisma.exerciseSet.findMany({
      include: {
        student: { select: { id: true, fullName: true, className: true } },
        questions: {
          orderBy: { orderIndex: "asc" },
          include: {
            question: {
              include: {
                answers: { orderBy: { orderIndex: "asc" } },
                lesson: {
                  select: {
                    lessonNumber: true,
                    title: true,
                    chapter: { select: { romanNumber: true, title: true } },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.chapter.findMany({
      where: { isOfficial: true, category: "OFFICIAL" },
      orderBy: [{ semester: { orderIndex: "asc" } }, { orderIndex: "asc" }],
      select: { id: true, romanNumber: true, title: true },
    }),
    prisma.lesson.findMany({
      where: { lessonKind: "OFFICIAL" },
      include: { chapter: { select: { romanNumber: true, orderIndex: true, semester: { select: { orderIndex: true } } } } },
      orderBy: [
        { chapter: { semester: { orderIndex: "asc" } } },
        { chapter: { orderIndex: "asc" } },
        { orderIndex: "asc" },
      ],
    }),
    prisma.mathType.findMany({
      include: { lesson: { select: { lessonNumber: true, title: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.student.findMany({
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true, className: true },
    }),
  ]);

  return (
    <PracticeWorkspace
      initialSets={sets as PracticeSetItem[]}
      chapters={chapters}
      lessons={lessons.map((l) => ({
        id: l.id,
        lessonNumber: l.lessonNumber,
        title: l.title,
        chapterRoman: l.chapter.romanNumber,
      }))}
      mathTypes={mathTypes.map((mt) => ({
        id: mt.id,
        name: mt.name,
        lessonTitle: `${mt.lesson.lessonNumber}. ${mt.lesson.title}`,
      }))}
      students={students}
    />
  );
}
