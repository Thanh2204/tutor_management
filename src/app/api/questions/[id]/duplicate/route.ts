import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const orig = await prisma.question.findUnique({
      where: { id },
      include: { answers: { orderBy: { orderIndex: "asc" } } },
    });

    if (!orig) {
      return NextResponse.json({ error: "Không tìm thấy câu hỏi gốc." }, { status: 404 });
    }

    const newCode = `${orig.code}-COPY-${String(Date.now()).slice(-3)}`;

    const cloned = await prisma.question.create({
      data: {
        code: newCode,
        lessonId: orig.lessonId,
        mathTypeId: orig.mathTypeId,
        content: `${orig.content} (Bản sao)`,
        imageUrl: orig.imageUrl,
        difficulty: orig.difficulty,
        questionType: orig.questionType,
        correctAnswer: orig.correctAnswer,
        stepByStepSolution: orig.stepByStepSolution,
        appliedFormulas: orig.appliedFormulas,
        solvingMethod: orig.solvingMethod,
        distractorAnalysis: orig.distractorAnalysis,
        estimatedMinutes: orig.estimatedMinutes,
        source: orig.source,
        tutorNote: orig.tutorNote,
        tags: orig.tags,
        isImportant: orig.isImportant,
        isFavorite: false,
        answers: {
          create: orig.answers.map((a, idx) => ({
            label: a.label,
            content: a.content,
            isCorrect: a.isCorrect,
            explanation: a.explanation,
            orderIndex: idx,
          })),
        },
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

    return NextResponse.json(cloned, { status: 201 });
  } catch (err) {
    console.error("POST /api/questions/[id]/duplicate error:", err);
    return NextResponse.json({ error: "Không thể nhân bản câu hỏi." }, { status: 500 });
  }
}
