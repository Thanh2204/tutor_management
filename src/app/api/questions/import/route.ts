import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/questions/import -> Tải file Excel (.xlsx) mẫu để gia sư điền và import hàng loạt
 */
export async function GET() {
  const sampleRows = [
    {
      MaBaiHoc: "T11-HK1-C1-B04",
      DoKho: "NHAN_BIET",
      HinhThuc: "TRAC_NGHIEM",
      DeBai: "Nghiệm của phương trình $\\cos x = 0$ là:",
      A: "$x = \\frac{\\pi}{2} + k\\pi$ ($k \\in \\mathbb{Z}$)",
      B: "$x = k\\pi$ ($k \\in \\mathbb{Z}$)",
      C: "$x = k2\\pi$ ($k \\in \\mathbb{Z}$)",
      D: "$x = \\frac{\\pi}{2} + k2\\pi$ ($k \\in \\mathbb{Z}$)",
      DapAn: "A",
      LoiGiai: "Trường hợp đặc biệt: $\\cos x = 0 \\iff x = \\frac{\\pi}{2} + k\\pi$ ($k \\in \\mathbb{Z}$).",
      PhuongPhap: "Áp dụng công thức nghiệm đặc biệt của phương trình cos.",
      Nguon: "SGK Toán 11 KNTT",
    },
    {
      MaBaiHoc: "T11-HK2-C9-B32",
      DoKho: "THONG_HIEU",
      HinhThuc: "TU_LUAN",
      DeBai: "Tính đạo hàm của hàm số $y = \\cos(3x - \\frac{\\pi}{4})$.",
      A: "",
      B: "",
      C: "",
      D: "",
      DapAn: "$y' = -3\\sin(3x - \\frac{\\pi}{4})$",
      LoiGiai: "Dùng công thức đạo hàm hàm hợp $(\\cos u)' = -u'\\sin u$ với $u = 3x - \\frac{\\pi}{4}$.",
      PhuongPhap: "Áp dụng quy tắc đạo hàm hàm hợp.",
      Nguon: "Tự soạn",
    },
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  XLSX.utils.book_append_sheet(wb, ws, "MauCauHoiToan11");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="mau-import-cau-hoi-toan11.xlsx"',
    },
  });
}

/**
 * POST /api/questions/import -> Nhận FormData có file .xlsx/.csv và import vào ngân hàng câu hỏi
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const fallbackLessonId = String(formData.get("lessonId") || "");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn file Excel (.xlsx) hoặc CSV." }, { status: 400 });
    }

    const arrayBuf = await file.arrayBuffer();
    const wb = XLSX.read(Buffer.from(arrayBuf), { type: "buffer" });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: "" });

    if (rows.length === 0) {
      return NextResponse.json({ error: "File không có dòng dữ liệu nào." }, { status: 400 });
    }

    const allLessons = await prisma.lesson.findMany({ select: { id: true, code: true } });
    const lessonByCode = new Map(allLessons.map((l) => [l.code.toUpperCase(), l.id]));
    const defaultLessonId = fallbackLessonId || allLessons[0]?.id;

    let importedCount = 0;
    const baseCount = await prisma.question.count();

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const content = String(r.DeBai ?? r.content ?? "").trim();
      if (!content) continue;

      const codeKey = String(r.MaBaiHoc ?? r.lessonCode ?? "").trim().toUpperCase();
      const lessonId = lessonByCode.get(codeKey) ?? defaultLessonId;
      if (!lessonId) continue;

      const difficulty = String(r.DoKho ?? r.difficulty ?? "THONG_HIEU").trim().toUpperCase();
      const questionType = String(r.HinhThuc ?? r.questionType ?? "TRAC_NGHIEM").trim().toUpperCase();
      const correctAnswer = String(r.DapAn ?? r.correctAnswer ?? "").trim();
      const solution =
        String(r.LoiGiai ?? r.solution ?? "").trim() ||
        "Đang cập nhật lời giải chi tiết.";

      const options = [
        { label: "A", content: String(r.A ?? "").trim() },
        { label: "B", content: String(r.B ?? "").trim() },
        { label: "C", content: String(r.C ?? "").trim() },
        { label: "D", content: String(r.D ?? "").trim() },
      ].filter((o) => o.content);

      const qCode = `Q-IMP-${String(baseCount + i + 1).padStart(3, "0")}-${String(Date.now()).slice(-3)}`;

      await prisma.question.create({
        data: {
          code: qCode,
          lessonId,
          content,
          difficulty: ["NHAN_BIET", "THONG_HIEU", "VAN_DUNG", "VAN_DUNG_CAO"].includes(difficulty)
            ? difficulty
            : "THONG_HIEU",
          questionType: [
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
          ].includes(questionType)
            ? questionType
            : "TRAC_NGHIEM",
          correctAnswer,
          stepByStepSolution: solution,
          solvingMethod: String(r.PhuongPhap ?? "").trim(),
          source: String(r.Nguon ?? "Import Excel").trim(),
          answers: {
            create: options.map((opt, idx) => ({
              label: opt.label,
              content: opt.content,
              isCorrect: opt.label.toUpperCase() === correctAnswer.toUpperCase(),
              explanation: "",
              orderIndex: idx,
            })),
          },
        },
      });
      importedCount++;
    }

    return NextResponse.json({ importedCount }, { status: 201 });
  } catch (err) {
    console.error("POST /api/questions/import error:", err);
    return NextResponse.json({ error: "Lỗi khi đọc file Excel/CSV." }, { status: 500 });
  }
}
