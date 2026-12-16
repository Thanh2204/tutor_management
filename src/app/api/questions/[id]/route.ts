import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateQuestionSchema = z.object({
  lessonId: z.string().min(1).optional(),
  mathTypeId: z.string().nullable().optional(),
  content: z.string().min(3).optional(),
  imageUrl: z.string().nullable().optional(),
  difficulty: z.enum(["NHAN_BIET", "THONG_HIEU", "VAN_DUNG", "VAN_DUNG_CAO"]).optional(),
  questionType: z
    .enum([
      "TRAC_NGHIEM",
      "DUNG_SAI",
      "TRA_LOI_NGAN",
      "DIEN_KET_QUA",
      "DIEN_KHUYET",
      "TU_LUAN",
      "THUC_TE",
      "CHUNG_MINH",
      "TIM_LOI_SAI",
      "HOAN_THIEN",
    ])
    .optional(),
  correctAnswer: z.string().optional(),
  stepByStepSolution: z.string().optional(),
  appliedFormulas: z.array(z.string()).optional(),
  solvingMethod: z.string().optional(),
  distractorAnalysis: z.string().optional(),
  estimatedMinutes: z.number().int().min(1).max(60).optional(),
  source: z.string().optional(),
  tutorNote: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isImportant: z.boolean().optional(),
  isFavorite: z.boolean().optional(),
  aiStatus: z.enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "REJECTED"]).optional(),
  isVerified: z.boolean().optional(),
  answers: z
    .array(
      z.object({
        label: z.string().min(1),
        content: z.string().min(1),
        isCorrect: z.boolean().default(false),
        explanation: z.string().optional().default(""),
      })
    )
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (d.answers !== undefined) {
      await prisma.answer.deleteMany({ where: { questionId: id } });
    }

    const updated = await prisma.question.update({
      where: { id },
      data: {
        ...(d.lessonId !== undefined && { lessonId: d.lessonId }),
        ...(d.mathTypeId !== undefined && { mathTypeId: d.mathTypeId }),
        ...(d.content !== undefined && { content: d.content }),
        ...(d.imageUrl !== undefined && { imageUrl: d.imageUrl }),
        ...(d.difficulty !== undefined && { difficulty: d.difficulty }),
        ...(d.questionType !== undefined && { questionType: d.questionType }),
        ...(d.correctAnswer !== undefined && { correctAnswer: d.correctAnswer }),
        ...(d.stepByStepSolution !== undefined && {
          stepByStepSolution: d.stepByStepSolution,
        }),
        ...(d.appliedFormulas !== undefined && {
          appliedFormulas: JSON.stringify(d.appliedFormulas),
        }),
        ...(d.solvingMethod !== undefined && { solvingMethod: d.solvingMethod }),
        ...(d.distractorAnalysis !== undefined && {
          distractorAnalysis: d.distractorAnalysis,
        }),
        ...(d.estimatedMinutes !== undefined && { estimatedMinutes: d.estimatedMinutes }),
        ...(d.source !== undefined && { source: d.source }),
        ...(d.tutorNote !== undefined && { tutorNote: d.tutorNote }),
        ...(d.tags !== undefined && { tags: JSON.stringify(d.tags) }),
        ...(d.isImportant !== undefined && { isImportant: d.isImportant }),
        ...(d.isFavorite !== undefined && { isFavorite: d.isFavorite }),
        ...(d.aiStatus !== undefined && { aiStatus: d.aiStatus }),
        ...(d.isVerified !== undefined && { isVerified: d.isVerified }),
        ...(d.answers !== undefined && {
          answers: {
            create: d.answers.map((a, idx) => ({
              label: a.label,
              content: a.content,
              isCorrect: a.isCorrect,
              explanation: a.explanation,
              orderIndex: idx,
            })),
          },
        }),
      },
      include: {
        lesson: {
          select: {
            id: true,
            code: true,
            lessonNumber: true,
            title: true,
            chapter: {
              select: {
                id: true,
                romanNumber: true,
                title: true,
                semesterId: true,
                semester: { select: { name: true } },
              },
            },
          },
        },
        mathType: { select: { id: true, name: true } },
        answers: { orderBy: { orderIndex: "asc" } },
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/questions/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật câu hỏi." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.question.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/questions/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa câu hỏi." }, { status: 500 });
  }
}
