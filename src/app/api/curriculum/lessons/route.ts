import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createLessonSchema = z.object({
  chapterId: z.string().min(1),
  lessonNumber: z.string().min(1).max(30),
  title: z.string().min(2).max(200),
  summary: z.string().optional().default(""),
  lessonKind: z
    .enum(["OFFICIAL", "CHAPTER_REVIEW", "EXPERIENCE", "SUPPLEMENTARY"])
    .optional()
    .default("SUPPLEMENTARY"),
  estimatedPeriods: z.number().int().min(1).max(20).optional().default(2),
  tutorNotes: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createLessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { chapterId, lessonNumber, title, summary, lessonKind, estimatedPeriods, tutorNotes } =
      parsed.data;

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { lessons: { select: { orderIndex: true } } },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Không tìm thấy chương đã chọn." }, { status: 404 });
    }

    const nextOrder =
      chapter.lessons.length > 0
        ? Math.max(...chapter.lessons.map((l) => l.orderIndex)) + 1
        : 1;

    const suffix = String(Date.now()).slice(-4);
    const code = `${chapter.code}-${lessonKind === "SUPPLEMENTARY" ? "CD" : "BS"}${suffix}`;

    const created = await prisma.lesson.create({
      data: {
        chapterId,
        code,
        lessonNumber,
        title,
        summary,
        isOfficial: lessonKind === "OFFICIAL",
        lessonKind,
        status: "DRAFT",
        estimatedPeriods,
        orderIndex: nextOrder,
        tutorNotes,
      },
      include: {
        _count: {
          select: { knowledgeContents: true, mathTypes: true, questions: true },
        },
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/curriculum/lessons error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi tạo bài học." }, { status: 500 });
  }
}
