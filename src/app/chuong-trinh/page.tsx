import React from "react";
import { prisma } from "@/lib/prisma";
import { CurriculumView } from "@/components/curriculum/CurriculumView";

export const dynamic = "force-dynamic";

export default async function CurriculumPage() {
  const course = await prisma.course.findFirst({
    where: { code: "TOAN-11-KNTT" },
    include: {
      semesters: {
        orderBy: { orderIndex: "asc" },
        include: {
          chapters: {
            orderBy: { orderIndex: "asc" },
            include: {
              lessons: {
                orderBy: { orderIndex: "asc" },
                include: {
                  _count: {
                    select: {
                      knowledgeContents: true,
                      mathTypes: true,
                      questions: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return <CurriculumView semesters={course?.semesters ?? []} />;
}
