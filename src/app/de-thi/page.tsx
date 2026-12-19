import React from "react";
import { prisma } from "@/lib/prisma";
import { getEnrichedExams } from "@/lib/exam-queries";
import {
  ExamWorkspace,
  type ExamItem,
  type ExamTemplateItem,
} from "@/components/exams/ExamWorkspace";

export const dynamic = "force-dynamic";

export default async function DeThiPage() {
  const [exams, templates, semesters, chapters] = await Promise.all([
    getEnrichedExams(),
    prisma.examTemplate.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.semester.findMany({
      orderBy: { orderIndex: "asc" },
      select: { id: true, name: true },
    }),
    prisma.chapter.findMany({
      where: { isOfficial: true, category: "OFFICIAL" },
      orderBy: [{ semester: { orderIndex: "asc" } }, { orderIndex: "asc" }],
      select: { id: true, romanNumber: true, title: true, semesterId: true },
    }),
  ]);

  return (
    <ExamWorkspace
      initialExams={exams as ExamItem[]}
      initialTemplates={templates as ExamTemplateItem[]}
      semesters={semesters}
      chapters={chapters}
    />
  );
}
