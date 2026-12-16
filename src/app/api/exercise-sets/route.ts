import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createSetSchema = z.object({
  title: z.string().min(2).max(200),
  mode: z.enum(["BY_LESSON", "BY_MATH_TYPE", "MIXED", "REMEDIAL"]).default("MIXED"),
  description: z.string().optional().default(""),
  estimatedMinutes: z.number().int().min(5).max(180).default(45),
  totalPoints: z.number().min(1).max(100).default(10),
  studentId: z.string().nullable().optional(),
  // Cách 1: Truyền thẳng danh sách questionIds (vd: tạo bộ bổ trợ từ câu sai hoặc chọn thủ công)
  questionIds: z.array(z.string()).optional(),
  // Cách 2: Tự động chọn từ ngân hàng theo cấu hình
  autoConfig: z
    .object({
      count: z.number().int().min(1).max(50).default(8),
      lessonId: z.string().optional(),
      mathTypeId: z.string().optional(),
      chapterWeights: z
        .array(z.object({ chapterId: z.string(), percent: z.number().min(0).max(100) }))
        .optional(),
      difficulties: z.array(z.string()).optional(),
      prioritizeImportant: z.boolean().optional().default(false),
    })
    .optional(),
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
  const sets = await prisma.exerciseSet.findMany({
    include: {
      student: { select: { id: true, fullName: true, className: true } },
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
  });

  return NextResponse.json({ sets });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu bộ luyện tập không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let selectedIds: string[] = [];

    if (d.questionIds && d.questionIds.length > 0) {
      selectedIds = Array.from(new Set(d.questionIds));
    } else {
      const cfg = d.autoConfig ?? { count: 8, prioritizeImportant: false };
      const diffFilter =
        cfg.difficulties && cfg.difficulties.length > 0
          ? { difficulty: { in: cfg.difficulties } }
          : {};

      if (d.mode === "BY_LESSON" && cfg.lessonId) {
        const pool = await prisma.question.findMany({
          where: { lessonId: cfg.lessonId, ...diffFilter },
          orderBy: cfg.prioritizeImportant ? { isImportant: "desc" } : undefined,
        });
        selectedIds = (cfg.prioritizeImportant ? pool : shuffle(pool))
          .slice(0, cfg.count)
          .map((q) => q.id);
      } else if (d.mode === "BY_MATH_TYPE" && cfg.mathTypeId) {
        const pool = await prisma.question.findMany({
          where: { mathTypeId: cfg.mathTypeId, ...diffFilter },
          orderBy: cfg.prioritizeImportant ? { isImportant: "desc" } : undefined,
        });
        selectedIds = (cfg.prioritizeImportant ? pool : shuffle(pool))
          .slice(0, cfg.count)
          .map((q) => q.id);
      } else if (cfg.chapterWeights && cfg.chapterWeights.length > 0) {
        // Chọn câu hỏi theo tỷ lệ % từng chương (Mixed Practice)
        const activeWeights = cfg.chapterWeights.filter((w) => w.percent > 0);
        const totalPct = activeWeights.reduce((sum, w) => sum + w.percent, 0) || 100;
        const picked = new Set<string>();

        for (const w of activeWeights) {
          const target = Math.max(1, Math.round((w.percent / totalPct) * cfg.count));
          const pool = await prisma.question.findMany({
            where: { lesson: { chapterId: w.chapterId }, ...diffFilter },
            orderBy: cfg.prioritizeImportant ? { isImportant: "desc" } : undefined,
          });
          const ordered = cfg.prioritizeImportant ? pool : shuffle(pool);
          for (const q of ordered.slice(0, target)) {
            if (picked.size < cfg.count) picked.add(q.id);
          }
        }
        // Nếu vẫn thiếu câu so với count, bổ sung ngẫu nhiên từ các chương đã chọn
        if (picked.size < cfg.count) {
          const fallbackPool = await prisma.question.findMany({
            where: {
              lesson: { chapterId: { in: activeWeights.map((w) => w.chapterId) } },
              id: { notIn: Array.from(picked) },
            },
          });
          for (const q of shuffle(fallbackPool)) {
            if (picked.size >= cfg.count) break;
            picked.add(q.id);
          }
        }
        selectedIds = Array.from(picked);
      } else {
        const pool = await prisma.question.findMany({
          where: diffFilter,
          orderBy: cfg.prioritizeImportant ? { isImportant: "desc" } : undefined,
        });
        selectedIds = (cfg.prioritizeImportant ? pool : shuffle(pool))
          .slice(0, cfg.count)
          .map((q) => q.id);
      }
    }

    if (selectedIds.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy câu hỏi phù hợp trong Ngân hàng bài tập theo tiêu chí đã chọn." },
        { status: 400 }
      );
    }

    const totalSets = await prisma.exerciseSet.count();
    const code = `BLT-T11-${String(totalSets + 1).padStart(3, "0")}-${String(Date.now()).slice(-3)}`;
    const pointPerQ = Number((d.totalPoints / selectedIds.length).toFixed(2));

    const created = await prisma.exerciseSet.create({
      data: {
        code,
        title: d.title,
        mode: d.mode,
        description: d.description,
        config: JSON.stringify(d.autoConfig ?? {}),
        estimatedMinutes: d.estimatedMinutes,
        totalPoints: d.totalPoints,
        status: "READY",
        studentId: d.studentId || null,
        questions: {
          create: selectedIds.map((qId, idx) => ({
            questionId: qId,
            orderIndex: idx + 1,
            points: pointPerQ,
          })),
        },
      },
      include: {
        student: { select: { id: true, fullName: true, className: true } },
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

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/exercise-sets error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi tạo bộ luyện tập." }, { status: 500 });
  }
}
