import { NextRequest, NextResponse } from "next/server";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

function cleanMathForWord(input: string): string {
  return input
    .replace(/\$\$/g, "")
    .replace(/\$/g, "")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^}]+)\}/g, "√($1)")
    .replace(/\\pi/g, "π")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\pm/g, "±")
    .replace(/\\mp/g, "∓")
    .replace(/\\le/g, "≤")
    .replace(/\\ge/g, "≥")
    .replace(/\\ne/g, "≠")
    .replace(/\\cdot/g, "·")
    .replace(/\\infty/g, "∞")
    .replace(/\\rightarrow|\\to/g, "→")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\Leftrightarrow/g, "⇔")
    .replace(/\\parallel/g, "//")
    .replace(/\\perp/g, "⊥")
    .replace(/\\in/g, "∈")
    .replace(/\\mathbb\{R\}/g, "ℝ")
    .replace(/\\mathbb\{Z\}/g, "ℤ")
    .replace(/\\mathbb\{N\}/g, "ℕ")
    .replace(/\\text\{([^}]+)\}/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\\[a-zA-Z]+/g, (m) => m.slice(1));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const semesterId = String(body.semesterId ?? "");
    const includeExercises = Boolean(body.includeExercises ?? true);

    const semester = await prisma.semester.findUnique({
      where: { id: semesterId },
      include: {
        chapters: {
          where: { isOfficial: true, category: "OFFICIAL" },
          orderBy: { orderIndex: "asc" },
          include: {
            lessons: {
              where: { lessonKind: "OFFICIAL" },
              orderBy: { orderIndex: "asc" },
              include: {
                knowledgeContents: { orderBy: { orderIndex: "asc" } },
                mathTypes: { orderBy: { orderIndex: "asc" } },
                questions: {
                  where: { aiStatus: "APPROVED" },
                  take: 4,
                  include: { answers: { orderBy: { orderIndex: "asc" } } },
                },
              },
            },
          },
        },
      },
    });

    if (!semester) {
      return NextResponse.json({ error: "Không tìm thấy học kỳ" }, { status: 404 });
    }

    const children: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: `ĐỀ CƯƠNG ÔN TẬP ${semester.name.toUpperCase()} — TOÁN 11`,
            bold: true,
            size: 32,
            color: "123B6D",
            font: "Arial",
          }),
        ],
        spacing: { after: 120 },
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: `Bộ sách Kết nối tri thức với cuộc sống (${semester.volumeName}) • Tài liệu dành cho Gia sư`,
            italics: true,
            size: 22,
            color: "555555",
            font: "Arial",
          }),
        ],
        spacing: { after: 320 },
      }),
    ];

    for (const ch of semester.chapters) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 280, after: 120 },
          border: {
            bottom: { color: "38A3E8", space: 4, style: BorderStyle.SINGLE, size: 12 },
          },
          children: [
            new TextRun({
              text: `CHƯƠNG ${ch.romanNumber}. ${ch.title.toUpperCase()}`,
              bold: true,
              size: 26,
              color: "123B6D",
              font: "Arial",
            }),
          ],
        })
      );

      for (const lesson of ch.lessons) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180, after: 80 },
            children: [
              new TextRun({
                text: `${lesson.lessonNumber}. ${lesson.title}`,
                bold: true,
                size: 23,
                color: "1E4E8C",
                font: "Arial",
              }),
            ],
          })
        );

        const formulas = safeJsonParse<Array<{ name: string; latex: string }>>(
          lesson.importantFormulas,
          []
        );
        if (formulas.length > 0) {
          children.push(
            new Paragraph({
              spacing: { after: 60 },
              children: [
                new TextRun({
                  text: "Công thức trọng tâm:",
                  bold: true,
                  size: 21,
                  font: "Arial",
                }),
              ],
            })
          );
          for (const f of formulas) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                indent: { left: 260 },
                children: [
                  new TextRun({ text: `• ${f.name}: `, bold: true, size: 20, font: "Arial" }),
                  new TextRun({ text: cleanMathForWord(f.latex), size: 20, font: "Arial" }),
                ],
              })
            );
          }
        }

        for (const kc of lesson.knowledgeContents) {
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 40 },
              children: [
                new TextRun({
                  text: `[Lý thuyết] ${kc.title}`,
                  bold: true,
                  size: 21,
                  color: "0F5132",
                  font: "Arial",
                }),
              ],
            })
          );
          for (const line of kc.content.split(/\n+/).filter(Boolean)) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                indent: { left: 200 },
                children: [
                  new TextRun({ text: cleanMathForWord(line), size: 20, font: "Arial" }),
                ],
              })
            );
          }
        }

        if (lesson.mathTypes.length > 0) {
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 40 },
              children: [
                new TextRun({
                  text: "Các dạng toán trọng tâm:",
                  bold: true,
                  size: 21,
                  color: "7C2D12",
                  font: "Arial",
                }),
              ],
            })
          );
          for (const mt of lesson.mathTypes) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                indent: { left: 260 },
                children: [
                  new TextRun({ text: `– ${mt.name}: `, bold: true, size: 20, font: "Arial" }),
                  new TextRun({ text: cleanMathForWord(mt.method), size: 20, font: "Arial" }),
                ],
              })
            );
          }
        }

        if (includeExercises && lesson.questions.length > 0) {
          children.push(
            new Paragraph({
              spacing: { before: 100, after: 40 },
              children: [
                new TextRun({
                  text: "Bài tập ôn tập tiêu biểu:",
                  bold: true,
                  size: 21,
                  color: "123B6D",
                  font: "Arial",
                }),
              ],
            })
          );
          lesson.questions.forEach((q, idx) => {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                indent: { left: 200 },
                children: [
                  new TextRun({ text: `Câu ${idx + 1}. `, bold: true, size: 20, font: "Arial" }),
                  new TextRun({ text: cleanMathForWord(q.content), size: 20, font: "Arial" }),
                ],
              })
            );
            if (q.answers.length > 0) {
              children.push(
                new Paragraph({
                  spacing: { after: 40 },
                  indent: { left: 360 },
                  children: [
                    new TextRun({
                      text: q.answers
                        .map((a) => `${a.label}. ${cleanMathForWord(a.content)}`)
                        .join("    "),
                      size: 19,
                      font: "Arial",
                    }),
                  ],
                })
              );
            }
            children.push(
              new Paragraph({
                spacing: { after: 80 },
                indent: { left: 360 },
                children: [
                  new TextRun({
                    text: `Đáp án: ${q.correctAnswer}`,
                    italics: true,
                    color: "15803D",
                    size: 19,
                    font: "Arial",
                  }),
                ],
              })
            );
          });
        }
      }
    }

    const doc = new Document({
      sections: [{ properties: {}, children }],
    });
    const buffer = await Packer.toBuffer(doc);
    const slug = semester.code.toLowerCase();

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="de-cuong-on-tap-${slug}-toan11.docx"`,
      },
    });
  } catch (error) {
    console.error("POST /api/export/semester-review-docx error:", error);
    return NextResponse.json(
      { error: "Không thể xuất file Đề cương ôn tập Học kỳ" },
      { status: 500 }
    );
  }
}
