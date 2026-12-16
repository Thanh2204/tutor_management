import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const answerInputSchema = z.object({
  label: z.string().min(1),
  content: z.string().min(1),
  isCorrect: z.boolean().default(false),
  explanation: z.string().optional().default(""),
});

const createQuestionSchema = z.object({
  lessonId: z.string().min(1),
  mathTypeId: z.string().nullable().optional(),
  content: z.string().min(3),
  imageUrl: z.string().nullable().optional(),
  difficulty: z
    .enum(["NHAN_BIET", "THONG_HIEU", "VAN_DUNG", "VAN_DUNG_CAO"])
    .default("THONG_HIEU"),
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
    .default("TRAC_NGHIEM"),
  correctAnswer: z.string().default(""),
  stepByStepSolution: z.string().min(1, "Cần có lời giải từng bước chi tiết."),
  appliedFormulas: z.array(z.string()).optional().default([]),
  solvingMethod: z.string().optional().default(""),
  distractorAnalysis: z.string().optional().default(""),
  estimatedMinutes: z.number().int().min(1).max(60).optional().default(3),
  source: z.string().optional().default("Tự soạn"),
  tutorNote: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([]),
  isImportant: z.boolean().optional().default(false),
  isFavorite: z.boolean().optional().default(false),
  answers: z.array(answerInputSchema).optional().default([]),
});

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const semesterId = sp.get("semesterId") || undefined;
  const chapterId = sp.get("chapterId") || undefined;
  const lessonId = sp.get("lessonId") || undefined;
  const mathTypeId = sp.get("mathTypeId") || undefined;
  const difficulty = sp.get("difficulty") || undefined;
  const questionType = sp.get("questionType") || undefined;
  const importantOnly = sp.get("important") === "true";
  const favoriteOnly = sp.get("favorite") === "true";
  const q = sp.get("q")?.trim() || undefined;

  const questions = await prisma.question.findMany({
    where: {
      ...(lessonId && { lessonId }),
      ...(mathTypeId && { mathTypeId }),
      ...(difficulty && { difficulty }),
      ...(questionType && { questionType }),
      ...(importantOnly && { isImportant: true }),
      ...(favoriteOnly && { isFavorite: true }),
      ...(chapterId && { lesson: { chapterId } }),
      ...(semesterId && { lesson: { chapter: { semesterId } } }),
      ...(q && {
        OR: [
          { content: { contains: q } },
          { code: { contains: q } },
          { source: { contains: q } },
          { stepByStepSolution: { contains: q } },
        ],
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
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ questions });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu câu hỏi không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const count = await prisma.question.count();
    const code = `Q-T11-${String(count + 1).padStart(3, "0")}-${String(Date.now()).slice(-3)}`;

    const created = await prisma.question.create({
      data: {
        code,
        lessonId: d.lessonId,
        mathTypeId: d.mathTypeId || null,
        content: d.content,
        imageUrl: d.imageUrl || null,
        difficulty: d.difficulty,
        questionType: d.questionType,
        correctAnswer: d.correctAnswer,
        stepByStepSolution: d.stepByStepSolution,
        appliedFormulas: JSON.stringify(d.appliedFormulas),
        solvingMethod: d.solvingMethod,
        distractorAnalysis: d.distractorAnalysis,
        estimatedMinutes: d.estimatedMinutes,
        source: d.source,
        tutorNote: d.tutorNote,
        tags: JSON.stringify(d.tags),
        isImportant: d.isImportant,
        isFavorite: d.isFavorite,
        answers: {
          create: d.answers.map((a, idx) => ({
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

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/questions error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi thêm câu hỏi." }, { status: 500 });
  }
}
