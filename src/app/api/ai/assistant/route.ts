import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const TASK_LABELS: Record<string, string> = {
  LESSON_PLAN: "Soạn giáo án chuẩn SGK KNTT",
  SUMMARY: "Tổng hợp kiến thức & công thức KaTeX",
  EXERCISE: "Tạo bài tập phân hóa 4 mức độ",
  EXPLAIN: "Giải thích bài toán từng bước",
  ERROR_ANALYSIS: "Phân tích lỗi sai học sinh",
  STUDY_PLAN: "Đề xuất kế hoạch ôn tập cá nhân hóa",
};

function buildSmartFallbackReply(
  taskType: string,
  prompt: string,
  lessonContext: {
    lessonNumber: string;
    title: string;
    code: string;
    objectives: string[];
    keyKnowledge: string[];
    formulas: Array<{ name: string; latex: string }>;
    mistakes: Array<{ mistake: string; correction: string }>;
  } | null
): string {
  const titleLine = lessonContext
    ? `**${lessonContext.lessonNumber}. ${lessonContext.title}** (\`${lessonContext.code}\`) — Toán 11 KNTT`
    : "**Toán 11 — Kết nối tri thức với cuộc sống**";

  const formulaBlock =
    lessonContext && lessonContext.formulas.length > 0
      ? lessonContext.formulas.map((f) => `- **${f.name}**: $${f.latex}$`).join("\n")
      : "- Chưa có công thức cố định trong CSDL cho mục này — gia sư có thể bổ sung trực tiếp ở Kho kiến thức.";

  const objBlock =
    lessonContext && lessonContext.objectives.length > 0
      ? lessonContext.objectives.map((o) => `- ${o}`).join("\n")
      : "- Nắm vững định nghĩa, công thức cơ bản và vận dụng giải bài tập chuẩn SGK KNTT.";

  const mistakeBlock =
    lessonContext && lessonContext.mistakes.length > 0
      ? lessonContext.mistakes
          .map((m) => `- **Lỗi**: ${m.mistake} → **Cách sửa**: ${m.correction}`)
          .join("\n")
      : "- Nhắc học sinh kiểm tra điều kiện xác định và dấu biểu thức trước khi kết luận.";

  if (taskType === "LESSON_PLAN") {
    return `### KHUNG GIÁO ÁN DẠY KÈM (90 PHÚT)\n**Bài học:** ${titleLine}\n**Yêu cầu gia sư:** ${prompt}\n\n**1. Mục tiêu cần đạt**\n${objBlock}\n\n**2. Tiến trình giảng dạy gợi ý**\n- **Hoạt động 1 — Khởi động & Ôn kiến thức cũ (10 phút):** Kiểm tra nhanh 2 câu nhận biết liên quan đến bài trước.\n- **Hoạt động 2 — Hình thành kiến thức & Công thức (25 phút):**\n${formulaBlock}\n- **Hoạt động 3 — Luyện tập có hướng dẫn (35 phút):** Làm 2 ví dụ cơ bản + 2 bài vận dụng, kiểm tra ngay các lỗi thường gặp:\n${mistakeBlock}\n- **Hoạt động 4 — Củng cố & Giao bài về nhà (20 phút):** Chốt sơ đồ tư duy và giao 5 câu từ Ngân hàng bài tập.\n\n*Lưu ý: Đây là khung soạn mẫu tự động từ dữ liệu SGK trong máy. Thêm \`GEMINI_API_KEY\` vào \`.env.local\` để kích hoạt AI Gemini phân tích sâu hơn.*`;
  }

  if (taskType === "EXERCISE") {
    return `### ĐỀ XUẤT CẤU TRÚC BÀI TẬP PHÂN HÓA 4 MỨC ĐỘ\n**Chủ đề:** ${titleLine}\n**Yêu cầu:** ${prompt}\n\n- **Nhận biết (30%):** Nhận diện công thức trực tiếp, bấm máy kiểm tra điều kiện.\n- **Thông hiểu (35%):** Áp dụng biến đổi 1–2 bước từ các công thức trọng tâm:\n${formulaBlock}\n- **Vận dụng (25%):** Bài toán kết hợp điều kiện khoảng/đoạn hoặc bài toán thực tế.\n- **Vận dụng cao (10%):** Biện luận tham số $m$ hoặc chứng minh hình học/giải tích tổng hợp.\n\n**Gợi ý kiểm duyệt trước khi lưu:** Gia sư nên kiểm tra lại điều kiện xác định và nghiệm ngoại lai của từng câu trước khi đưa vào Ngân hàng bài tập.`;
  }

  if (taskType === "ERROR_ANALYSIS") {
    return `### PHÂN TÍCH LỖI SAI & HƯỚNG KHẮC PHỤC\n**Bài học liên quan:** ${titleLine}\n**Mô tả từ gia sư:** ${prompt}\n\n**Các lỗi cốt lõi cần kiểm tra ở học sinh:**\n${mistakeBlock}\n\n**Đề xuất quy trình chữa bài 3 bước:**\n1. Yêu cầu học sinh tự khoanh vùng bước biến đổi bị sai dấu hoặc thiếu điều kiện.\n2. Cho làm lại ngay 1 câu tương tự ở mức Thông hiểu để xác nhận đã hiểu bản chất.\n3. Vào mục **Luyện tập tổng hợp → Chấm & Chữa bài** để tạo bộ bổ trợ riêng từ các câu sai.`;
  }

  return `### TỔNG HỢP HỖ TRỢ GIẢNG DẠY — ${TASK_LABELS[taskType] ?? "TRỢ LÝ TOÁN 11"}\n**Chủ đề:** ${titleLine}\n**Yêu cầu:** ${prompt}\n\n**Công thức & Trọng tâm SGK KNTT:**\n${formulaBlock}\n\n**Lưu ý sư phạm khi giảng:**\n${mistakeBlock}\n\n*Mẹo: Cấu hình \`GEMINI_API_KEY\` trong \`.env.local\` để AI Gemini trả lời chi tiết mọi bài toán và tự sinh giáo án/câu hỏi tùy biến.*`;
}

export async function GET() {
  const conversations = await prisma.aIConversation.findMany({
    orderBy: { updatedAt: "desc" },
    take: 20,
  });
  return NextResponse.json({
    conversations,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body.prompt || "").trim();
    const taskType = String(body.taskType || "GENERAL");
    const lessonId = body.lessonId ? String(body.lessonId) : null;
    const conversationId = body.conversationId ? String(body.conversationId) : null;

    if (!prompt) {
      return NextResponse.json({ error: "Vui lòng nhập yêu cầu cho trợ lý AI." }, { status: 400 });
    }

    let lessonContext: {
      lessonNumber: string;
      title: string;
      code: string;
      objectives: string[];
      keyKnowledge: string[];
      formulas: Array<{ name: string; latex: string }>;
      mistakes: Array<{ mistake: string; correction: string }>;
    } | null = null;

    if (lessonId) {
      const l = await prisma.lesson.findUnique({ where: { id: lessonId } });
      if (l) {
        lessonContext = {
          lessonNumber: l.lessonNumber,
          title: l.title,
          code: l.code,
          objectives: safeJsonParse<string[]>(l.objectives, []),
          keyKnowledge: safeJsonParse<string[]>(l.keyKnowledge, []),
          formulas: safeJsonParse<Array<{ name: string; latex: string }>>(l.importantFormulas, []),
          mistakes: safeJsonParse<Array<{ mistake: string; correction: string }>>(
            l.commonMistakes,
            []
          ),
        };
      }
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    let reply = "";
    let provider: "gemini" | "offline-smart" = "offline-smart";

    if (apiKey) {
      const systemPrompt = [
        "Bạn là AI Teaching Assistant chuyên biệt hỗ trợ GIA SƯ dạy môn Toán lớp 11 theo SGK Kết nối tri thức với cuộc sống (Bộ GD&ĐT Việt Nam).",
        "Quy tắc bắt buộc:",
        "1. Bám sát chương trình Toán 11 KNTT, không bịa kiến thức không có trong SGK.",
        "2. Mọi công thức toán học phải viết bằng chuẩn LaTeX đặt trong $...$ (inline) hoặc $$...$$ (display).",
        "3. Lời giải phải trình bày lập luận từng bước rõ ràng, chính xác để gia sư kiểm duyệt trước khi dạy.",
        "4. Trả lời bằng tiếng Việt ngắn gọn, khoa học, chuyên nghiệp.",
        lessonContext
          ? `Ngữ cảnh bài học đang chọn: ${lessonContext.lessonNumber}. ${lessonContext.title} (${lessonContext.code}).`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents: [
                {
                  role: "user",
                  parts: [{ text: `[Nhiệm vụ: ${TASK_LABELS[taskType] ?? taskType}]\n${prompt}` }],
                },
              ],
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            reply = text;
            provider = "gemini";
          }
        }
      } catch (e) {
        console.error("Gemini API fallback triggered:", e);
      }
    }

    if (!reply) {
      reply = buildSmartFallbackReply(taskType, prompt, lessonContext);
    }

    const now = new Date().toISOString();
    const userMsg: ChatMessage = { role: "user", content: prompt, timestamp: now };
    const aiMsg: ChatMessage = { role: "assistant", content: reply, timestamp: now };

    let conversation;
    if (conversationId) {
      const existing = await prisma.aIConversation.findUnique({ where: { id: conversationId } });
      const prevMsgs = safeJsonParse<ChatMessage[]>(existing?.messages, []);
      conversation = await prisma.aIConversation.update({
        where: { id: conversationId },
        data: { messages: JSON.stringify([...prevMsgs, userMsg, aiMsg]) },
      });
    } else {
      conversation = await prisma.aIConversation.create({
        data: {
          title: prompt.slice(0, 70),
          taskType,
          messages: JSON.stringify([userMsg, aiMsg]),
        },
      });
    }

    return NextResponse.json({ reply, provider, conversation });
  } catch (err) {
    console.error("POST /api/ai/assistant error:", err);
    return NextResponse.json({ error: "Lỗi khi xử lý yêu cầu AI." }, { status: 500 });
  }
}
