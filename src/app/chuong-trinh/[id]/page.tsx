import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import {
  LessonDetailClient,
  type LessonDetailData,
} from "@/components/curriculum/LessonDetailClient";

export const dynamic = "force-dynamic";

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: {
      chapter: {
        include: {
          semester: true,
          references: { orderBy: { createdAt: "asc" } },
        },
      },
      knowledgeContents: { orderBy: { orderIndex: "asc" } },
      mathTypes: { orderBy: { orderIndex: "asc" } },
      questions: {
        where: { aiStatus: "APPROVED" },
        include: { answers: { orderBy: { orderIndex: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
      references: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!lesson) {
    notFound();
  }

  const allRefs = [...lesson.references, ...lesson.chapter.references];
  const uniqueRefs = Array.from(new Map(allRefs.map((r) => [r.id, r])).values());

  const formatted: LessonDetailData = {
    id: lesson.id,
    code: lesson.code,
    lessonNumber: lesson.lessonNumber,
    title: lesson.title,
    summary: lesson.summary,
    isOfficial: lesson.isOfficial,
    lessonKind: lesson.lessonKind,
    status: lesson.status,
    estimatedPeriods: lesson.estimatedPeriods,
    objectives: safeJsonParse<string[]>(lesson.objectives, []),
    keyKnowledge: safeJsonParse<string[]>(lesson.keyKnowledge, []),
    importantFormulas: safeJsonParse(lesson.importantFormulas, []),
    commonMistakes: safeJsonParse(lesson.commonMistakes, []),
    prerequisites: safeJsonParse<string[]>(lesson.prerequisites, []),
    tutorNotes: lesson.tutorNotes,
    chapter: {
      romanNumber: lesson.chapter.romanNumber,
      title: lesson.chapter.title,
      domain: lesson.chapter.domain,
      semester: {
        name: lesson.chapter.semester.name,
        volumeName: lesson.chapter.semester.volumeName,
      },
    },
    knowledgeContents: lesson.knowledgeContents,
    mathTypes: lesson.mathTypes.map((mt) => ({
      id: mt.id,
      code: mt.code,
      name: mt.name,
      recognitionSigns: mt.recognitionSigns,
      method: mt.method,
      formulas: safeJsonParse<string[]>(mt.formulas, []),
      solvingSteps: safeJsonParse<string[]>(mt.solvingSteps, []),
      basicExample: safeJsonParse(mt.basicExample, { problem: "", solution: "" }),
      appliedExample: safeJsonParse(mt.appliedExample, { problem: "", solution: "" }),
      advancedExample: safeJsonParse(mt.advancedExample, { problem: "", solution: "" }),
      tips: mt.tips,
      commonMistakes: mt.commonMistakes,
      difficultyScope: mt.difficultyScope,
    })),
    questions: lesson.questions,
    references: uniqueRefs.map((r) => ({
      id: r.id,
      title: r.title,
      sourceName: r.sourceName,
      url: r.url,
      materialType: r.materialType,
      description: r.description,
    })),
  };

  return <LessonDetailClient lesson={formatted} />;
}
