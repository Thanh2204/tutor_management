import { NextRequest, NextResponse } from "next/server";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  TextRun,
} from "docx";
import { prisma } from "@/lib/prisma";
import {
  cleanMathForOffice,
  EXPORT_SCOPE_LABELS,
  EXPORT_TEMPLATE_THEMES,
  loadLessonExportBundle,
  slugifyFilename,
  type ExportScope,
  type ExportTemplate,
} from "@/lib/export-helpers";

function createCalloutBox(
  title: string,
  lines: string[],
  borderHex: string,
  fillHex: string
): Paragraph[] {
  const paragraphs: Paragraph[] = [
    new Paragraph({
      spacing: { before: 160, after: 60 },
      shading: { type: ShadingType.CLEAR, color: "auto", fill: fillHex },
      border: {
        left: { color: borderHex, style: BorderStyle.SINGLE, size: 18, space: 8 },
      },
      indent: { left: 160, right: 120 },
      children: [
        new TextRun({
          text: title,
          bold: true,
          color: borderHex,
          font: "Arial",
          size: 22,
        }),
      ],
    }),
  ];

  for (const line of lines) {
    paragraphs.push(
      new Paragraph({
        spacing: { before: 40, after: 60 },
        shading: { type: ShadingType.CLEAR, color: "auto", fill: fillHex },
        border: {
          left: { color: borderHex, style: BorderStyle.SINGLE, size: 18, space: 8 },
        },
        indent: { left: 200, right: 120 },
        children: [
          new TextRun({
            text: cleanMathForOffice(line),
            font: "Arial",
            size: 21,
            color: "1E293B",
          }),
        ],
      })
    );
  }
  return paragraphs;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lessonId = String(body.lessonId || "");
    const scope = (body.scope || "FULL_LESSON") as ExportScope;
    const template = (body.template || "NAVY_SGK") as ExportTemplate;

    if (!lessonId) {
      return NextResponse.json({ error: "Thiếu lessonId để xuất tài liệu." }, { status: 400 });
    }

    const bundle = await loadLessonExportBundle(lessonId, scope);
    if (!bundle) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    const theme = EXPORT_TEMPLATE_THEMES[template] ?? EXPORT_TEMPLATE_THEMES.NAVY_SGK;
    const includeTheory = [
      "FULL_LESSON",
      "THEORY_ONLY",
      "THEORY_AND_EXAMPLES",
      "CHAPTER_REVIEW",
    ].includes(scope);
    const includeMathTypes = [
      "FULL_LESSON",
      "THEORY_AND_EXAMPLES",
      "MATH_TYPES",
      "CHAPTER_REVIEW",
    ].includes(scope);
    const includeQuestions = [
      "FULL_LESSON",
      "EXERCISES_ONLY",
      "EXERCISES_WITH_SOLUTIONS",
      "CHAPTER_REVIEW",
    ].includes(scope);
    const includeSolutions = scope !== "EXERCISES_ONLY";

    const docTitle =
      scope === "CHAPTER_REVIEW"
        ? `ÔN TẬP CHƯƠNG ${bundle.chapterRoman}: ${bundle.chapterTitle.toUpperCase()}`
        : `${bundle.primaryLesson.lessonNumber.toUpperCase()}. ${bundle.primaryLesson.title.toUpperCase()}`;

    const children: Paragraph[] = [
      // Trang bìa chuyên nghiệp
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 120 },
        children: [
          new TextRun({
            text: "TOÁN 11 — KẾT NỐI TRI THỨC VỚI CUỘC SỐNG",
            bold: true,
            color: theme.accentHex,
            font: "Arial",
            size: 24,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 160 },
        children: [
          new TextRun({
            text: docTitle,
            bold: true,
            color: theme.primaryHex,
            font: "Arial",
            size: 36,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: `${bundle.semesterName} (${bundle.volumeName}) • Chương ${bundle.chapterRoman}: ${bundle.chapterTitle}`,
            italics: true,
            color: "475569",
            font: "Arial",
            size: 22,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 320 },
        children: [
          new TextRun({
            text: `Phạm vi: ${EXPORT_SCOPE_LABELS[scope]}  |  Biên soạn: ${bundle.tutorName}  |  Năm học ${bundle.schoolYear}`,
            color: "64748B",
            font: "Arial",
            size: 20,
          }),
        ],
      }),
    ];

    // Mục lục tóm tắt
    children.push(
      ...createCalloutBox(
        "CẤU TRÚC TÀI LIỆU",
        bundle.lessons.map((l, idx) => `${idx + 1}. ${l.lessonNumber}. ${l.title} (${l.code})`),
        theme.primaryHex,
        theme.softBgHex
      )
    );

    // Nội dung từng bài học
    for (const lesson of bundle.lessons) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 320, after: 120 },
          children: [
            new TextRun({
              text: `${lesson.lessonNumber}. ${lesson.title}`,
              bold: true,
              color: theme.primaryHex,
              font: "Arial",
              size: 28,
            }),
          ],
        })
      );

      if (includeTheory) {
        if (lesson.objectives.length > 0) {
          children.push(
            ...createCalloutBox(
              "MỤC TIÊU CẦN ĐẠT",
              lesson.objectives.map((o) => `• ${o}`),
              theme.accentHex,
              theme.softBgHex
            )
          );
        }

        if (lesson.importantFormulas.length > 0) {
          children.push(
            ...createCalloutBox(
              "KHUNG GHI NHỚ — CÔNG THỨC TRỌNG TÂM",
              lesson.importantFormulas.map(
                (f) => `• ${f.name}: ${cleanMathForOffice(f.latex)}${f.note ? ` (${f.note})` : ""}`
              ),
              theme.primaryHex,
              "F8FAFC"
            )
          );
        }

        for (const kc of lesson.knowledgeContents) {
          children.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 80 },
              children: [
                new TextRun({
                  text: kc.title,
                  bold: true,
                  color: theme.primaryHex,
                  font: "Arial",
                  size: 24,
                }),
              ],
            })
          );
          for (const line of kc.content.split("\n").filter((x: string) => x.trim())) {
            children.push(
              new Paragraph({
                spacing: { before: 40, after: 60 },
                children: [
                  new TextRun({
                    text: cleanMathForOffice(line),
                    font: "Arial",
                    size: 22,
                    color: "0F172A",
                  }),
                ],
              })
            );
          }
        }

        if (lesson.commonMistakes.length > 0) {
          children.push(
            ...createCalloutBox(
              "KHUNG CHÚ Ý — LỖI HỌC SINH THƯỜNG MẮC",
              lesson.commonMistakes.map(
                (m) => `• Lỗi: ${m.mistake} → Khắc phục: ${m.correction}`
              ),
              "B91C1C",
              "FEF2F2"
            )
          );
        }
      }

      if (includeMathTypes && lesson.mathTypes.length > 0) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 260, after: 100 },
            children: [
              new TextRun({
                text: "HỆ THỐNG CÁC DẠNG TOÁN & PHƯƠNG PHÁP GIẢI",
                bold: true,
                color: theme.primaryHex,
                font: "Arial",
                size: 25,
              }),
            ],
          })
        );

        lesson.mathTypes.forEach((mt, idx) => {
          children.push(
            new Paragraph({
              spacing: { before: 160, after: 60 },
              children: [
                new TextRun({
                  text: `Dạng ${idx + 1}: ${mt.name}`,
                  bold: true,
                  color: theme.accentHex,
                  font: "Arial",
                  size: 23,
                }),
              ],
            })
          );
          if (mt.recognitionSigns) {
            children.push(
              new Paragraph({
                spacing: { after: 50 },
                children: [
                  new TextRun({ text: "Dấu hiệu nhận biết: ", bold: true, font: "Arial", size: 21 }),
                  new TextRun({ text: cleanMathForOffice(mt.recognitionSigns), font: "Arial", size: 21 }),
                ],
              })
            );
          }
          if (mt.method) {
            children.push(
              new Paragraph({
                spacing: { after: 50 },
                children: [
                  new TextRun({ text: "Phương pháp giải: ", bold: true, font: "Arial", size: 21 }),
                  new TextRun({ text: cleanMathForOffice(mt.method), font: "Arial", size: 21 }),
                ],
              })
            );
          }
          if (mt.solvingSteps.length > 0) {
            for (const step of mt.solvingSteps) {
              children.push(
                new Paragraph({
                  indent: { left: 240 },
                  spacing: { after: 40 },
                  children: [
                    new TextRun({ text: `– ${cleanMathForOffice(step)}`, font: "Arial", size: 21 }),
                  ],
                })
              );
            }
          }

          const examples = [
            { label: "Ví dụ cơ bản", ex: mt.basicExample },
            { label: "Ví dụ vận dụng", ex: mt.appliedExample },
            { label: "Ví dụ nâng cao", ex: mt.advancedExample },
          ].filter((e) => e.ex.problem);

          for (const item of examples) {
            children.push(
              ...createCalloutBox(
                `KHUNG VÍ DỤ — ${item.label.toUpperCase()}`,
                [
                  `Đề bài: ${item.ex.problem}`,
                  ...(item.ex.solution ? [`Lời giải: ${item.ex.solution}`] : []),
                ],
                "7C3AED",
                "FAF5FF"
              )
            );
          }
        });
      }

      if (includeQuestions && lesson.questions.length > 0) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 260, after: 100 },
            children: [
              new TextRun({
                text: includeSolutions
                  ? "BÀI TẬP LUYỆN TẬP (KÈM ĐÁP ÁN & LỜI GIẢI)"
                  : "PHIẾU BÀI TẬP LUYỆN TẬP",
                bold: true,
                color: theme.primaryHex,
                font: "Arial",
                size: 25,
              }),
            ],
          })
        );

        lesson.questions.forEach((q, idx) => {
          children.push(
            new Paragraph({
              spacing: { before: 140, after: 60 },
              children: [
                new TextRun({
                  text: `Câu ${idx + 1} (${q.code}): `,
                  bold: true,
                  font: "Arial",
                  size: 22,
                  color: theme.primaryHex,
                }),
                new TextRun({
                  text: cleanMathForOffice(q.content),
                  font: "Arial",
                  size: 22,
                }),
              ],
            })
          );

          for (const ans of q.answers) {
            children.push(
              new Paragraph({
                indent: { left: 260 },
                spacing: { after: 30 },
                children: [
                  new TextRun({
                    text: `${ans.label}. `,
                    bold: true,
                    font: "Arial",
                    size: 21,
                  }),
                  new TextRun({
                    text: cleanMathForOffice(ans.content),
                    font: "Arial",
                    size: 21,
                  }),
                ],
              })
            );
          }

          if (includeSolutions) {
            children.push(
              new Paragraph({
                indent: { left: 200 },
                spacing: { before: 40, after: 80 },
                children: [
                  new TextRun({
                    text: `Đáp án: ${cleanMathForOffice(q.correctAnswer)}. `,
                    bold: true,
                    color: "047857",
                    font: "Arial",
                    size: 20,
                  }),
                  new TextRun({
                    text: cleanMathForOffice(q.stepByStepSolution),
                    italics: true,
                    color: "334155",
                    font: "Arial",
                    size: 20,
                  }),
                ],
              })
            );
          }
        });
      }
    }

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
                      text: `AI Math Tutor 11 • ${bundle.primaryLesson.lessonNumber}: ${bundle.primaryLesson.title}`,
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
                      text: `Tài liệu giảng dạy nội bộ (${bundle.tutorName}) — Trang `,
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
    const filename = `${slugifyFilename(`${bundle.primaryLesson.code}-${scope}`)}.docx`;

    // Ghi nhận lịch sử xuất vào TeachingMaterial & PersonalDocument
    await Promise.all([
      prisma.teachingMaterial.create({
        data: {
          lessonId,
          title: `${bundle.primaryLesson.lessonNumber} — ${EXPORT_SCOPE_LABELS[scope]}`,
          format: "DOCX",
          templateName: theme.name,
          scope,
          filePath: filename,
        },
      }),
      prisma.personalDocument.create({
        data: {
          title: `${bundle.primaryLesson.lessonNumber}. ${bundle.primaryLesson.title} (${EXPORT_SCOPE_LABELS[scope]})`,
          category: "Tài liệu bài giảng",
          fileType: "DOCX",
          fileSize: `${Math.max(1, Math.round(buffer.length / 1024))} KB`,
          filePath: filename,
          description: `Xuất từ Kho kiến thức Toán 11 KNTT · Template: ${theme.name}`,
          tags: JSON.stringify([bundle.primaryLesson.code, "DOCX", scope]),
        },
      }),
    ]);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("POST /api/export/docx error:", err);
    return NextResponse.json({ error: "Lỗi khi tạo file Word (.docx)." }, { status: 500 });
  }
}
