import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createExamSchema = z.object({
  title: z.string().min(2).max(200),
  examType: z
    .enum([
      "THUONG_XUYEN",
      "15_PHUT",
      "GIUA_HK1",
      "CUOI_HK1",
      "GIUA_HK2",
      "CUOI_HK2",
      "CUOI_NAM",
      "CHUONG",
    ])
    .default("GIUA_HK1"),
  schoolYear: z.string().default("2025–2026"),
  semesterId: z.string().nullable().optional(),
  chapterIds: z.array(z.string()).optional().default([]),
  durationMinutes: z.number().int().min(10).max(180).default(45),
  totalPoints: z.number().min(1).max(100).default(10),
  counts: z.object({
    NHAN_BIET: z.number().int().min(0).max(30).default(3),
    THONG_HIEU: z.number().int().min(0).max(30).default(3),
    VAN_DUNG: z.number().int().min(0).max(30).default(2),
    VAN_DUNG_CAO: z.number().int().min(0).max(30).default(1),
  }),
  variantCount: z.number().int().min(1).max(4).default(1),
  baseVariantCode: z.number().int().min(100).max(990).default(101),
  shuffleQuestions: z.boolean().default(true),
  shuffleAnswers: z.boolean().default(true),
  source: z.string().optional().default("Tự soạn"),
  saveAsTemplate: z.boolean().optional().default(false),
  templateName: z.string().optional().default(""),
});

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function GET() {
  const [exams, templates] = await Promise.all([
    prisma.exam.findMany({
      include: {
        semester: { select: { id: true, name: true } },
        questions: {
          orderBy: { orderIndex: "asc" },
          include: {
            question: {
              include: {
                answers: { orderBy: { orderIndex: "asc" } },
                lesson: {
                  select: {
                    lessonNumber: true,
                    title: true,
                    chapter: { select: { romanNumber: true, title: true } },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.examTemplate.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ exams, templates });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createExamSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Cấu hình ma trận đề thi không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const chapterScope =
      d.chapterIds.length > 0
        ? { lesson: { chapterId: { in: d.chapterIds } } }
        : d.semesterId
        ? { lesson: { chapter: { semesterId: d.semesterId } } }
        : {};

    // Lấy câu hỏi theo ma trận 4 mức độ, chống trùng lặp tuyệt đối
    const pickedIds = new Set<string>();
    const difficultyLevels = ["NHAN_BIET", "THONG_HIEU", "VAN_DUNG", "VAN_DUNG_CAO"] as const;

    for (const level of difficultyLevels) {
      const target = d.counts[level];
      if (target <= 0) continue;

      const pool = await prisma.question.findMany({
        where: {
          difficulty: level,
          ...chapterScope,
          id: { notIn: Array.from(pickedIds) },
        },
      });
      for (const q of shuffle(pool).slice(0, target)) {
        pickedIds.add(q.id);
      }
    }

    // Nếu ngân hàng trong phạm vi chọn chưa đủ số lượng yêu cầu, bổ sung thêm câu không trùng từ toàn bộ phạm vi
    const requestedTotal =
      d.counts.NHAN_BIET +
      d.counts.THONG_HIEU +
      d.counts.VAN_DUNG +
      d.counts.VAN_DUNG_CAO;

    if (pickedIds.size < requestedTotal) {
      const extraPool = await prisma.question.findMany({
        where: {
          ...chapterScope,
          id: { notIn: Array.from(pickedIds) },
        },
      });
      for (const q of shuffle(extraPool)) {
        if (pickedIds.size >= requestedTotal) break;
        pickedIds.add(q.id);
      }
    }

    const baseQuestionIds = Array.from(pickedIds);
    if (baseQuestionIds.length === 0) {
      return NextResponse.json(
        { error: "Không có câu hỏi nào trong Ngân hàng khớp phạm vi chương đã chọn." },
        { status: 400 }
      );
    }

    const pointPerQ = Number((d.totalPoints / baseQuestionIds.length).toFixed(2));
    const existingCount = await prisma.exam.count();
    const createdExams = [];

    for (let v = 0; v < d.variantCount; v++) {
      const variantCode = String(d.baseVariantCode + v);
      const orderedIds =
        d.shuffleQuestions && (v > 0 || d.shuffleQuestions)
          ? shuffle(baseQuestionIds)
          : baseQuestionIds;

      const code = `DE-T11-${variantCode}-${String(existingCount + v + 1).padStart(3, "0")}-${String(
        Date.now()
      ).slice(-3)}`;

      const exam = await prisma.exam.create({
        data: {
          code,
          title:
            d.variantCount > 1 ? `${d.title} (Mã đề ${variantCode})` : d.title,
          examType: d.examType,
          schoolYear: d.schoolYear,
          semesterId: d.semesterId || null,
          variantCode,
          durationMinutes: d.durationMinutes,
          totalPoints: d.totalPoints,
          matrixConfig: JSON.stringify({
            counts: d.counts,
            chapterIds: d.chapterIds,
            shuffleQuestions: d.shuffleQuestions,
            shuffleAnswers: d.shuffleAnswers,
          }),
          source: d.source,
          status: "READY",
          questions: {
            create: orderedIds.map((qId, idx) => ({
              questionId: qId,
              orderIndex: idx + 1,
              points: pointPerQ,
            })),
          },
        },
        include: {
          semester: { select: { id: true, name: true } },
          questions: {
            orderBy: { orderIndex: "asc" },
            include: {
              question: {
                include: {
                  answers: { orderBy: { orderIndex: "asc" } },
                  lesson: {
                    select: {
                      lessonNumber: true,
                      title: true,
                      chapter: { select: { romanNumber: true, title: true } },
                    },
                  },
                },
              },
            },
          },
        },
      });
      createdExams.push(exam);
    }

    let template = null;
    if (d.saveAsTemplate) {
      template = await prisma.examTemplate.create({
        data: {
          name: d.templateName.trim() || `Mẫu ${d.title}`,
          examType: d.examType,
          durationMinutes: d.durationMinutes,
          totalPoints: d.totalPoints,
          matrixConfig: JSON.stringify({
            counts: d.counts,
            chapterIds: d.chapterIds,
          }),
          description: `${baseQuestionIds.length} câu · ${d.durationMinutes} phút · ${d.totalPoints} điểm`,
        },
      });
    }

    return NextResponse.json({ createdExams, template }, { status: 201 });
  } catch (err) {
    console.error("POST /api/exams error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi tạo đề thi." }, { status: 500 });
  }
}
