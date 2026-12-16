import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateLessonSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  summary: z.string().optional(),
  status: z.enum(["NOT_STARTED", "DRAFT", "READY"]).optional(),
  estimatedPeriods: z.number().int().min(1).max(20).optional(),
  objectives: z.array(z.string()).optional(),
  keyKnowledge: z.array(z.string()).optional(),
  importantFormulas: z
    .array(z.object({ name: z.string(), latex: z.string(), note: z.string().optional() }))
    .optional(),
  commonMistakes: z
    .array(z.object({ mistake: z.string(), correction: z.string() }))
    .optional(),
  prerequisites: z.array(z.string()).optional(),
  tutorNotes: z.string().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: {
      chapter: { include: { semester: true } },
      knowledgeContents: { orderBy: { orderIndex: "asc" } },
      mathTypes: { orderBy: { orderIndex: "asc" } },
      questions: {
        include: { answers: { orderBy: { orderIndex: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }
  return NextResponse.json(lesson);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateLessonSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.lesson.update({
      where: { id },
      data: {
        ...(d.title !== undefined && { title: d.title }),
        ...(d.summary !== undefined && { summary: d.summary }),
        ...(d.status !== undefined && { status: d.status }),
        ...(d.estimatedPeriods !== undefined && { estimatedPeriods: d.estimatedPeriods }),
        ...(d.objectives !== undefined && { objectives: JSON.stringify(d.objectives) }),
        ...(d.keyKnowledge !== undefined && { keyKnowledge: JSON.stringify(d.keyKnowledge) }),
        ...(d.importantFormulas !== undefined && {
          importantFormulas: JSON.stringify(d.importantFormulas),
        }),
        ...(d.commonMistakes !== undefined && {
          commonMistakes: JSON.stringify(d.commonMistakes),
        }),
        ...(d.prerequisites !== undefined && {
          prerequisites: JSON.stringify(d.prerequisites),
        }),
        ...(d.tutorNotes !== undefined && { tutorNotes: d.tutorNotes }),
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/curriculum/lessons/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật bài học." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const lesson = await prisma.lesson.findUnique({ where: { id } });
    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }
    if (lesson.isOfficial) {
      return NextResponse.json(
        { error: "Không thể xóa bài học chính thức thuộc SGK Kết nối tri thức." },
        { status: 400 }
      );
    }
    await prisma.lesson.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/curriculum/lessons/[id] error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi xóa bài học." }, { status: 500 });
  }
}
