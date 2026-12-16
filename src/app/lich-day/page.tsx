import React from "react";
import { prisma } from "@/lib/prisma";
import {
  ScheduleWorkspace,
  type ScheduleItem,
} from "@/components/schedule/ScheduleWorkspace";

export const dynamic = "force-dynamic";

export default async function LichDayPage() {
  const [schedules, students, lessons] = await Promise.all([
    prisma.studySchedule.findMany({
      include: {
        student: { select: { id: true, fullName: true, className: true } },
        lesson: {
          select: {
            id: true,
            lessonNumber: true,
            title: true,
            chapter: { select: { romanNumber: true } },
          },
        },
      },
      orderBy: [{ scheduledDate: "asc" }, { startTime: "asc" }],
    }),
    prisma.student.findMany({
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true, className: true },
    }),
    prisma.lesson.findMany({
      where: { lessonKind: "OFFICIAL" },
      include: {
        chapter: {
          select: {
            romanNumber: true,
            orderIndex: true,
            semester: { select: { orderIndex: true } },
          },
        },
      },
      orderBy: [
        { chapter: { semester: { orderIndex: "asc" } } },
        { chapter: { orderIndex: "asc" } },
        { orderIndex: "asc" },
      ],
    }),
  ]);

  const serialized: ScheduleItem[] = schedules.map((s) => ({
    ...s,
    scheduledDate: s.scheduledDate.toISOString(),
  }));

  const readyOfficialLessons = lessons.filter((l) => l.status === "READY").length;

  return (
    <ScheduleWorkspace
      initialSchedules={serialized}
      students={students}
      lessons={lessons.map((l) => ({
        id: l.id,
        lessonNumber: l.lessonNumber,
        title: l.title,
        chapterRoman: l.chapter.romanNumber,
      }))}
      totalOfficialLessons={lessons.length}
      readyOfficialLessons={readyOfficialLessons}
    />
  );
}
