import { NextRequest, NextResponse } from "next/server";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  TextRun,
} from "docx";
import { prisma } from "@/lib/prisma";
import { cleanMathForOffice, slugifyFilename } from "@/lib/export-helpers";

type PaperMode = "PAPER_ONLY" | "ANSWER_KEY" | "DETAILED_SOLUTIONS";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const kind = body.kind === "exam" ? "exam" : "exerciseSet";
    const id = String(body.id || "");
    const mode = (body.mode || "PAPER_ONLY") as PaperMode;

    if (!id) {
      return NextResponse.json({ error: "Thiếu mã bộ bài tập / đề thi." }, { status: 400 });
    }

    const tutor = await prisma.user.findFirst();
    const tutorName = tutor?.fullName ?? "Gia sư Toán 11";

    let title = "";
    let code = "";
    let subtitle = "";
    let duration = 45;
    let totalPoints = 10;
    let items: Array<{
      points: number;
      question: {
        code: string;
        content: string;
        correctAnswer: string;
        stepByStepSolution: string;
        answers: Array<{ label: string; content: string }>;
      };
    }> = [];

    if (kind === "exam") {
      const exam = await prisma.exam.findUnique({
        where: { id },
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: {
              question: { include: { answers: { orderBy: { orderIndex: "asc" } } } },
            },
          },
        },
      });
      if (!exam) return NextResponse.json({ error: "Không tìm thấy đề thi." }, { status: 404 });
      title = exam.title;
      code = exam.code;
      duration = exam.durationMinutes;
      totalPoints = exam.totalPoints;
      subtitle = `Mã đề: ${exam.variantCode}  |  Thời gian làm bài: ${duration} phút  |  Tổng điểm: ${totalPoints}`;
      items = exam.questions;
    } else {
      const set = await prisma.exerciseSet.findUnique({
        where: { id },
        include: {
          student: true,
          questions: {
            orderBy: { orderIndex: "asc" },
            include: {
              question: { include: { answers: { orderBy: { orderIndex: "asc" } } } },
            },
          },
        },
      });
      if (!set) {
        return NextResponse.json({ error: "Không tìm thấy bộ luyện tập." }, { status: 404 });
      }
      title = set.title;
      code = set.code;
      duration = set.estimatedMinutes;
      totalPoints = set.totalPoints;
      subtitle = `Thời gian dự kiến: ${duration} phút  |  Tổng điểm: ${totalPoints}${
        set.student ? `  |  Học sinh: ${set.student.fullName} (${set.student.className})` : ""
      }`;
      items = set.questions;
    }

    const modeLabel =
      mode === "PAPER_ONLY"
        ? "PHIẾU HỌC SINH (ĐỀ BÀI)"
        : mode === "ANSWER_KEY"
        ? "BẢNG ĐÁP ÁN & THANG ĐIỂM"
        : "PHIẾU GIA SƯ (ĐÁP ÁN, PHƯƠNG PHÁP & LỜI GIẢI CHI TIẾT)";

    const children: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: "MÔN TOÁN 11 — SGK KẾT NỐI TRI THỨC VỚI CUỘC SỐNG",
            bold: true,
            color: "38A3E8",
            font: "Arial",
            size: 20,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            color: "123B6D",
            font: "Arial",
            size: 30,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: `[ ${modeLabel} ]`,
            bold: true,
            color: mode === "PAPER_ONLY" ? "123B6D" : "047857",
            font: "Arial",
            size: 22,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: subtitle,
            italics: true,
            color: "475569",
            font: "Arial",
            size: 20,
          }),
        ],
      }),
    ];

    if (mode === "PAPER_ONLY") {
      children.push(
        new Paragraph({
          spacing: { after: 220 },
          shading: { type: ShadingType.CLEAR, color: "auto", fill: "EEF3F9" },
          border: {
            left: { color: "123B6D", style: BorderStyle.SINGLE, size: 16, space: 8 },
          },
          indent: { left: 120, right: 120 },
          children: [
            new TextRun({
              text: "Họ và tên: .........................................  Lớp: .........  Ngày làm bài: ....../....../202...  Điểm: .........",
              font: "Arial",
              size: 20,
              color: "0F172A",
            }),
          ],
        })
      );
    }

    items.forEach((entry, idx) => {
      const q = entry.question;
      if (mode === "ANSWER_KEY") {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 60 },
            children: [
              new TextRun({
                text: `Câu ${idx + 1} (${entry.points} điểm): `,
                bold: true,
                color: "123B6D",
                font: "Arial",
                size: 22,
              }),
              new TextRun({
                text: cleanMathForOffice(q.correctAnswer),
                bold: true,
                color: "047857",
                font: "Arial",
                size: 22,
              }),
            ],
          })
        );
        return;
      }

      // PAPER_ONLY hoặc DETAILED_SOLUTIONS
      children.push(
        new Paragraph({
          spacing: { before: 160, after: 60 },
          children: [
            new TextRun({
              text: `Câu ${idx + 1} (${entry.points} điểm): `,
              bold: true,
              color: "123B6D",
              font: "Arial",
              size: 22,
            }),
            new TextRun({
              text: cleanMathForOffice(q.content),
              font: "Arial",
              size: 22,
              color: "0F172A",
            }),
          ],
        })
      );

      for (const ans of q.answers) {
        children.push(
          new Paragraph({
            indent: { left: 260 },
            spacing: { after: 35 },
            children: [
              new TextRun({ text: `${ans.label}. `, bold: true, font: "Arial", size: 21 }),
              new TextRun({ text: cleanMathForOffice(ans.content), font: "Arial", size: 21 }),
            ],
          })
        );
      }

      // Khoảng trống trình bày lời giải cho Phiếu học sinh nếu là câu tự luận / trả lời ngắn
      if (mode === "PAPER_ONLY" && q.answers.length === 0) {
        for (let line = 0; line < 4; line++) {
          children.push(
            new Paragraph({
              indent: { left: 200 },
              spacing: { before: 40, after: 40 },
              children: [
                new TextRun({
                  text: "..................................................................................................................................................",
                  color: "CBD5E1",
                  font: "Arial",
                  size: 18,
                }),
              ],
            })
          );
        }
      }

      if (mode === "DETAILED_SOLUTIONS") {
        children.push(
          new Paragraph({
            indent: { left: 200, right: 120 },
            spacing: { before: 60, after: 100 },
            shading: { type: ShadingType.CLEAR, color: "auto", fill: "ECFDF5" },
            border: {
              left: { color: "059669", style: BorderStyle.SINGLE, size: 14, space: 6 },
            },
            children: [
              new TextRun({
                text: `Đáp án: ${cleanMathForOffice(q.correctAnswer)}\n`,
                bold: true,
                color: "047857",
                font: "Arial",
                size: 21,
              }),
              new TextRun({
                text: `Hướng dẫn giải: ${cleanMathForOffice(q.stepByStepSolution)}`,
                font: "Arial",
                size: 20,
                color: "1E293B",
              }),
            ],
          })
        );
      }
    });

    const doc = new Document({
      sections: [
        {
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: `${title} • ${code}`,
                      color: "64748B",
                      font: "Arial",
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `AI Math Tutor 11 (${tutorName}) — Trang `,
                      color: "64748B",
                      font: "Arial",
                      size: 18,
                    }),
                    new TextRun({
                      children: [PageNumber.CURRENT],
                      color: "64748B",
                      font: "Arial",
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          },
          children,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const filename = `${slugifyFilename(`${code}-${mode}`)}.docx`;

    await prisma.personalDocument.create({
      data: {
        title: `${title} (${modeLabel})`,
        category: kind === "exam" ? "Đề kiểm tra" : "Bộ luyện tập",
        fileType: "DOCX",
        fileSize: `${Math.max(1, Math.round(buffer.length / 1024))} KB`,
        filePath: filename,
        description: `Xuất từ hệ thống AI Math Tutor 11 · ${items.length} câu hỏi`,
        tags: JSON.stringify([code, kind, mode]),
      },
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("POST /api/export/assessment-docx error:", err);
    return NextResponse.json({ error: "Lỗi khi xuất file Word." }, { status: 500 });
  }
}
