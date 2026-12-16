import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.exerciseSet.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/exercise-sets/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa bộ luyện tập." }, { status: 500 });
  }
}

/**
 * POST /api/exercise-sets/[id] -> Lưu kết quả chấm chữa bài vào StudentAssessment
 * và tùy chọn tạo luôn bộ bài tập bổ trợ (REMEDIAL) từ các câu học sinh làm sai.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const studentId = String(body.studentId || "");
    const score = Number(body.score ?? 0);
    const maxScore = Number(body.maxScore ?? 10);
    const correctCount = Number(body.correctCount ?? 0);
    const totalCount = Number(body.totalCount ?? 0);
    const wrongQuestionIds: string[] = Array.isArray(body.wrongQuestionIds)
      ? body.wrongQuestionIds
      : [];
    const mistakeNotes = String(body.mistakeNotes || "");
    const createRemedial = Boolean(body.createRemedial);

    const exSet = await prisma.exerciseSet.findUnique({
      where: { id },
      include: {
        questions: {
          include: { question: { include: { lesson: true } } },
        },
      },
    });
    if (!exSet) {
      return NextResponse.json({ error: "Không tìm thấy bộ luyện tập." }, { status: 404 });
    }

    const firstChapterId = exSet.questions[0]?.question.lesson.chapterId ?? null;
    const ratio = maxScore > 0 ? score / maxScore : 0;
    const rating =
      ratio >= 0.85 ? "Tốt" : ratio >= 0.7 ? "Khá" : ratio >= 0.5 ? "Cần cải thiện" : "Cần ôn tập";

    let assessment = null;
    if (studentId) {
      assessment = await prisma.studentAssessment.create({
        data: {
          studentId,
          chapterId: firstChapterId,
          title: `Chấm bài: ${exSet.title}`,
          score: Number(score.toFixed(2)),
          maxScore,
          correctCount,
          totalCount,
          mistakeNotes,
          rating,
        },
      });
    }

    let remedialSet = null;
    if (createRemedial && wrongQuestionIds.length > 0) {
      const count = await prisma.exerciseSet.count();
      const code = `BLT-BT-${String(count + 1).padStart(3, "0")}-${String(Date.now()).slice(-3)}`;
      const pt = Number((10 / wrongQuestionIds.length).toFixed(2));
      remedialSet = await prisma.exerciseSet.create({
        data: {
          code,
          title: `Bộ bổ trợ lỗi sai — ${exSet.title}`,
          mode: "REMEDIAL",
          description: `Tự động tổng hợp từ ${wrongQuestionIds.length} câu học sinh làm sai. Ghi chú: ${mistakeNotes}`,
          estimatedMinutes: Math.max(15, wrongQuestionIds.length * 4),
          totalPoints: 10,
          status: "READY",
          studentId: studentId || null,
          questions: {
            create: wrongQuestionIds.map((qId, idx) => ({
              questionId: qId,
              orderIndex: idx + 1,
              points: pt,
            })),
          },
        },
      });
    }

    return NextResponse.json({ assessment, remedialSet }, { status: 201 });
  } catch (err) {
    console.error("POST /api/exercise-sets/[id] grading error:", err);
    return NextResponse.json({ error: "Lỗi khi lưu kết quả chấm bài." }, { status: 500 });
  }
}
