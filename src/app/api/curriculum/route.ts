import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

  if (!course) {
    return NextResponse.json({ error: "Chưa khởi tạo dữ liệu chương trình Toán 11." }, { status: 404 });
  }

  return NextResponse.json(course);
}
