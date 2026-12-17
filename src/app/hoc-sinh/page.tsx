import React from "react";
import { prisma } from "@/lib/prisma";
import {
  StudentWorkspace,
  type StudentDetailItem,
} from "@/components/students/StudentWorkspace";

export const dynamic = "force-dynamic";

export default async function HocSinhPage() {
  const [students, lessons] = await Promise.all([
    prisma.student.findMany({
      include: {
        studyRecords: {
          orderBy: { studyDate: "desc" },
          include: {
            lesson: { select: { id: true, lessonNumber: true, title: true } },
            sessionNote: { select: { id: true, title: true } },
          },
        },
        assessments: {
          orderBy: { assessmentDate: "desc" },
          include: {
            chapter: { select: { id: true, romanNumber: true, title: true } },
          },
        },
        exerciseSets: {
          orderBy: { createdAt: "desc" },
          select: { id: true, code: true, title: true, mode: true, createdAt: true },
        },
      },
      orderBy: { fullName: "asc" },
    }),
    prisma.lesson.findMany({
      where: { lessonKind: "OFFICIAL" },
      include: {
        chapter: { select: { romanNumber: true, orderIndex: true, semester: { select: { orderIndex: true } } } },
      },
      orderBy: [
        { chapter: { semester: { orderIndex: "asc" } } },
        { chapter: { orderIndex: "asc" } },
        { orderIndex: "asc" },
      ],
    }),
  ]);

  const serialized: StudentDetailItem[] = students.map((s) => ({
    ...s,
    startDate: s.startDate.toISOString(),
    studyRecords: s.studyRecords.map((r) => ({
      ...r,
      studyDate: r.studyDate.toISOString(),
    })),
    assessments: s.assessments.map((a) => ({
      ...a,
      assessmentDate: a.assessmentDate.toISOString(),
    })),
    exerciseSets: s.exerciseSets.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    })),
  }));

  return (
    <StudentWorkspace
      initialStudents={serialized}
      lessons={lessons.map((l) => ({
        id: l.id,
        lessonNumber: l.lessonNumber,
        title: l.title,
        chapterRoman: l.chapter.romanNumber,
      }))}
    />
  );
}
