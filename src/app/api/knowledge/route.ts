import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createKnowledgeSchema = z.object({
  lessonId: z.string().min(1),
  sectionType: z.enum([
    "THEORY",
    "FORMULA_TABLE",
    "MINDMAP",
    "EXAMPLE",
    "TIPS",
    "DISTINCTION",
    "VISUAL",
  ]),
  title: z.string().min(2).max(200),
  content: z.string().min(1),
  metadata: z.string().optional().default("{}"),
  tutorNote: z.string().optional().default(""),
});

export async function GET(req: NextRequest) {
  const lessonId = req.nextUrl.searchParams.get("lessonId");

  if (lessonId) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: { include: { semester: true } },
        knowledgeContents: { orderBy: { orderIndex: "asc" } },
        mathTypes: {
          orderBy: { orderIndex: "asc" },
          include: {
            questions: {
              include: { answers: { orderBy: { orderIndex: "asc" } } },
              orderBy: { createdAt: "asc" },
            },
          },
        },
        questions: {
          include: { answers: { orderBy: { orderIndex: "asc" } } },
          orderBy: { createdAt: "desc" },
        },
        teachingMaterials: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    });
    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }
    return NextResponse.json(lesson);
  }

  const lessons = await prisma.lesson.findMany({
    include: {
      chapter: { include: { semester: true } },
      _count: {
        select: {
          knowledgeContents: true,
          mathTypes: true,
          questions: true,
        },
      },
    },
    orderBy: [{ chapter: { semester: { orderIndex: "asc" } } }, { chapter: { orderIndex: "asc" } }, { orderIndex: "asc" }],
  });

  return NextResponse.json({ lessons });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createKnowledgeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const count = await prisma.knowledgeContent.count({
      where: { lessonId: d.lessonId },
    });

    const created = await prisma.knowledgeContent.create({
      data: {
        lessonId: d.lessonId,
        sectionType: d.sectionType,
        title: d.title,
        content: d.content,
        metadata: d.metadata,
        tutorNote: d.tutorNote,
        orderIndex: count + 1,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/knowledge error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi thêm nội dung kiến thức." }, { status: 500 });
  }
}
