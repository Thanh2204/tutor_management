import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const presetSchema = z.object({
  semesterId: z.string().min(1),
  title: z.string().min(2).max(200).optional(),
  variantCode: z.string().default("101"),
  tnCount: z.number().int().min(0).max(24).default(12),
  dsCount: z.number().int().min(0).max(6).default(2),
  tlnCount: z.number().int().min(0).max(10).default(4),
  tlCount: z.number().int().min(0).max(6).default(3),
});

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Chọn câu hỏi phân bổ đều qua các chương của học kỳ (round-robin) để đề ôn tập phủ đều toàn bộ chương.
 */
function pickBalancedByChapter<T extends { id: string; lesson: { chapterId: string } }>(
  pool: T[],
  count: number,
  usedIds: Set<string>
): T[] {
  if (count <= 0) return [];
  const available = shuffle(pool.filter((q) => !usedIds.has(q.id)));
  const byChapter = new Map<string, T[]>();
  for (const q of available) {
    const cid = q.lesson.chapterId;
    if (!byChapter.has(cid)) byChapter.set(cid, []);
    byChapter.get(cid)!.push(q);
  }
  const chapterKeys = shuffle(Array.from(byChapter.keys()));
  const picked: T[] = [];
  let cursor = 0;
  while (picked.length < count && chapterKeys.length > 0) {
    const key = chapterKeys[cursor % chapterKeys.length];
    const list = byChapter.get(key)!;
    const item = list.shift();
    if (item) {
      picked.push(item);
      usedIds.add(item.id);
    }
    if (list.length === 0) {
      byChapter.delete(key);
      chapterKeys.splice(cursor % chapterKeys.length, 1);
    } else {
      cursor++;
    }
  }
  return picked;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = presetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Cấu hình đề ôn tập học kỳ không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const semester = await prisma.semester.findUnique({
      where: { id: d.semesterId },
      select: { id: true, code: true, name: true },
    });
    if (!semester) {
      return NextResponse.json({ error: "Không tìm thấy học kỳ" }, { status: 404 });
    }

    const pool = await prisma.question.findMany({
      where: {
        aiStatus: "APPROVED",
        lesson: { chapter: { semesterId: semester.id } },
      },
      include: {
        lesson: { select: { chapterId: true } },
      },
    });

    const usedIds = new Set<string>();
    const tnPicked = pickBalancedByChapter(
      pool.filter((q) => q.questionType === "TRAC_NGHIEM"),
      d.tnCount,
      usedIds
    );
    const dsPicked = pickBalancedByChapter(
      pool.filter((q) => q.questionType === "DUNG_SAI"),
      d.dsCount,
      usedIds
    );
    const tlnPicked = pickBalancedByChapter(
      pool.filter((q) => q.questionType === "TRA_LOI_NGAN" || q.questionType === "DIEN_KET_QUA"),
      d.tlnCount,
      usedIds
    );
    const tlPicked = pickBalancedByChapter(
      pool.filter((q) => ["TU_LUAN", "THUC_TE", "CHUNG_MINH"].includes(q.questionType)),
      d.tlCount,
      usedIds
    );

    const orderedQuestions = [
      ...tnPicked.map((q) => ({ id: q.id, points: 0.25 })),
      ...dsPicked.map((q) => ({ id: q.id, points: 1.0 })),
      ...tlnPicked.map((q) => ({ id: q.id, points: 0.5 })),
      ...tlPicked.map((q) => ({ id: q.id, points: 1.0 })),
    ];

    if (orderedQuestions.length === 0) {
      return NextResponse.json(
        { error: "Học kỳ này chưa có đủ câu hỏi trong Ngân hàng để tạo đề." },
        { status: 400 }
      );
    }

    const existingCount = await prisma.exam.count();
    const isHK1 = semester.code.includes("HK1");
    const examTitle =
      d.title?.trim() ||
      `Đề ôn tập ${semester.name} Toán 11 KNTT (Chuẩn CV 7991 — Mã ${d.variantCode})`;

    const totalPoints = Number(
      orderedQuestions.reduce((acc, q) => acc + q.points, 0).toFixed(2)
    );

    const created = await prisma.exam.create({
      data: {
        code: `DE-7991-${String(existingCount + 1).padStart(3, "0")}-${Date.now().toString().slice(-4)}`,
        title: examTitle,
        examType: isHK1 ? "CUOI_HK1" : "CUOI_HK2",
        schoolYear: "2025–2026",
        semesterId: semester.id,
        variantCode: d.variantCode,
        durationMinutes: 90,
        totalPoints,
        source: "Đề ôn tập chuẩn Công văn 7991",
        status: "READY",
        matrixConfig: JSON.stringify({
          standard: "CV_7991",
          tn: tnPicked.length,
          ds: dsPicked.length,
          tln: tlnPicked.length,
          tl: tlPicked.length,
        }),
        questions: {
          create: orderedQuestions.map((q, idx) => ({
            questionId: q.id,
            orderIndex: idx,
            points: q.points,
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

    return NextResponse.json(
      {
        exam: created,
        summary: {
          tn: tnPicked.length,
          ds: dsPicked.length,
          tln: tlnPicked.length,
          tl: tlPicked.length,
          total: orderedQuestions.length,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/exams/semester-preset error:", error);
    return NextResponse.json({ error: "Không thể tạo đề ôn tập học kỳ" }, { status: 500 });
  }
}
