import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

/**
 * POST /api/questions/ai-generate
 * Tạo câu hỏi nháp bằng AI (hoặc khung sinh toán 11 thông minh) ở trạng thái PENDING_REVIEW.
 * TUYỆT ĐỐI không đưa thẳng vào ngân hàng chính thức (APPROVED) khi gia sư chưa duyệt.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lessonId = String(body.lessonId || "");
    const mathTypeId = body.mathTypeId ? String(body.mathTypeId) : null;
    const difficulty = String(body.difficulty || "THONG_HIEU");
    const questionType = String(body.questionType || "TRAC_NGHIEM");
    const customGoal = String(body.customGoal || "").trim();

    if (!lessonId) {
      return NextResponse.json({ error: "Vui lòng chọn bài học Toán 11." }, { status: 400 });
    }

    const [lesson, mathType] = await Promise.all([
      prisma.lesson.findUnique({ where: { id: lessonId } }),
      mathTypeId ? prisma.mathType.findUnique({ where: { id: mathTypeId } }) : null,
    ]);

    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    const formulas = safeJsonParse<Array<{ name: string; latex: string }>>(
      lesson.importantFormulas,
      []
    );
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    let generated = {
      content: `Cho bài toán thuộc **${lesson.lessonNumber}. ${lesson.title}**${
        mathType ? ` (${mathType.name})` : ""
      }${customGoal ? ` — ${customGoal}` : ""}. Hãy vận dụng công thức trọng tâm ${
        formulas[0] ? `$${formulas[0].latex}$` : "của bài học"
      } để giải quyết yêu cầu và trình bày rõ từng bước.`,
      correctAnswer: "Cần gia sư xác nhận đáp án sau khi rà soát số liệu",
      stepByStepSolution:
        "Bước 1: Xác định điều kiện xác định và dạng toán.\nBước 2: Áp dụng công thức trọng tâm để biến đổi.\nBước 3: Đối chiếu điều kiện và kết luận.",
      solvingMethod: mathType?.method || "Vận dụng lý thuyết trọng tâm SGK Toán 11 KNTT.",
      distractorAnalysis: "Cần rà soát các phương án nhiễu trước khi duyệt.",
      answers:
        questionType === "TRAC_NGHIEM"
          ? [
              { label: "A", content: "Phương án A (đáp án đề xuất)", isCorrect: true },
              { label: "B", content: "Phương án B (nhiễu dấu)", isCorrect: false },
              { label: "C", content: "Phương án C (nhiễu điều kiện)", isCorrect: false },
              { label: "D", content: "Phương án D (nhiễu công thức)", isCorrect: false },
            ]
          : [],
    };

    if (apiKey) {
      try {
        const prompt = [
          `Hãy tạo 1 câu hỏi Toán lớp 11 (SGK Kết nối tri thức) thuộc bài "${lesson.lessonNumber}. ${lesson.title}"`,
          mathType ? `Dạng toán: "${mathType.name}".` : "",
          `Độ khó: ${difficulty}. Hình thức: ${questionType}.`,
          customGoal ? `Yêu cầu bổ sung của gia sư: ${customGoal}.` : "",
          `Trả về JSON thuần (không markdown fence) theo cấu trúc: {"content":"...","correctAnswer":"...","stepByStepSolution":"...","solvingMethod":"...","distractorAnalysis":"...","answers":[{"label":"A","content":"...","isCorrect":true},...]}`,
          `Công thức toán đặt trong $...$ (KaTeX). Đảm bảo tính toán 100% chính xác.`,
        ]
          .filter(Boolean)
          .join("\n");

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            if (parsed.content && parsed.stepByStepSolution) {
              generated = {
                content: String(parsed.content),
                correctAnswer: String(parsed.correctAnswer || ""),
                stepByStepSolution: String(parsed.stepByStepSolution),
                solvingMethod: String(parsed.solvingMethod || ""),
                distractorAnalysis: String(parsed.distractorAnalysis || ""),
                answers: Array.isArray(parsed.answers) ? parsed.answers : [],
              };
            }
          }
        }
      } catch (e) {
        console.error("AI question generation fallback:", e);
      }
    }

    const code = `Q-AI-${String(Date.now()).slice(-6)}`;
    const created = await prisma.question.create({
      data: {
        code,
        lessonId,
        mathTypeId,
        content: generated.content,
        difficulty,
        questionType,
        correctAnswer: generated.correctAnswer,
        stepByStepSolution: generated.stepByStepSolution,
        solvingMethod: generated.solvingMethod,
        distractorAnalysis: generated.distractorAnalysis,
        source: apiKey ? "AI Gemini (Chờ duyệt)" : "AI Đề xuất mẫu (Chờ duyệt)",
        isSystemAuthored: true,
        aiStatus: "PENDING_REVIEW",
        isVerified: false,
        answers: {
          create: generated.answers.map((a, idx) => ({
            label: a.label,
            content: a.content,
            isCorrect: Boolean(a.isCorrect),
            explanation: "",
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
    console.error("POST /api/questions/ai-generate error:", err);
    return NextResponse.json({ error: "Lỗi khi sinh câu hỏi bằng AI." }, { status: 500 });
  }
}
