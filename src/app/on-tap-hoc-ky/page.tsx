import React from "react";
import { prisma } from "@/lib/prisma";
import {
  SemesterReviewClient,
  type SemesterReviewData,
} from "@/components/semester-review/SemesterReviewClient";

export const dynamic = "force-dynamic";

export default async function OnTapHocKyPage() {
  const semesters = await prisma.semester.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      chapters: {
        where: { isOfficial: true, category: "OFFICIAL" },
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            where: { lessonKind: "OFFICIAL" },
            orderBy: { orderIndex: "asc" },
            include: {
              knowledgeContents: {
                orderBy: { orderIndex: "asc" },
                select: {
                  id: true,
                  sectionType: true,
                  title: true,
                  content: true,
                  tutorNote: true,
                },
              },
              mathTypes: {
                orderBy: { orderIndex: "asc" },
                select: {
                  id: true,
                  code: true,
                  name: true,
                  recognitionSigns: true,
                  method: true,
                  tips: true,
                  difficultyScope: true,
                },
              },
              questions: {
                where: { aiStatus: "APPROVED" },
                orderBy: [{ isImportant: "desc" }, { createdAt: "desc" }],
                include: {
                  answers: { orderBy: { orderIndex: "asc" } },
                  mathType: { select: { name: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  return <SemesterReviewClient semesters={semesters as SemesterReviewData[]} />;
}
