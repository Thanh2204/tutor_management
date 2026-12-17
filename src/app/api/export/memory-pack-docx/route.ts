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
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { cleanMathForOffice, slugifyFilename } from "@/lib/export-helpers";
import type { StudyMemoryPack } from "@/lib/memory-pack-types";

function headingParagraph(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 260, after: 100 },
    border: {
      bottom: { color: "38A3E8", style: BorderStyle.SINGLE, size: 8, space: 4 },
    },
    children: [
      new TextRun({
        text,
        bold: true,
        font: "Arial",
        size: 26,
        color: "123B6D",
      }),
    ],
  });
}

function calloutParagraphs(
  title: string,
  lines: string[],
  borderHex: string,
  fillHex: string
): Paragraph[] {
  const result: Paragraph[] = [
    new Paragraph({
      spacing: { before: 120, after: 40 },
      shading: { type: ShadingType.CLEAR, color: "auto", fill: fillHex },
      border: {
        left: { color: borderHex, style: BorderStyle.SINGLE, size: 18, space: 8 },
      },
      indent: { left: 140, right: 100 },
      children: [
        new TextRun({
          text: cleanMathForOffice(title),
          bold: true,
          font: "Arial",
          size: 22,
          color: borderHex,
        }),
      ],
    }),
  ];

  for (const line of lines) {
    result.push(
      new Paragraph({
        spacing: { before: 30, after: 50 },
        shading: { type: ShadingType.CLEAR, color: "auto", fill: fillHex },
        border: {
          left: { color: borderHex, style: BorderStyle.SINGLE, size: 18, space: 8 },
        },
        indent: { left: 180, right: 100 },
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
  return result;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Thiếu id phiếu ghi nhớ." }, { status: 400 });
    }

    const row = await prisma.sessionNote.findUnique({
      where: { id },
      include: { student: { select: { fullName: true } } },
    });
    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy phiếu ghi nhớ." }, { status: 404 });
    }

    const pack = safeJsonParse<StudyMemoryPack | null>(row.memoryPackJson, null);
    if (!pack) {
      return NextResponse.json({ error: "Phiếu ghi nhớ chưa có nội dung." }, { status: 400 });
    }

    const children: Array<Paragraph | Table> = [];

    // Header Banner
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 60 },
        children: [
          new TextRun({
            text: "PHIẾU GHI NHỚ SAU BUỔI HỌC • TOÁN 11 KNTT",
            bold: true,
            font: "Arial",
            size: 20,
            color: "38A3E8",
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 40, after: 80 },
        children: [
          new TextRun({
            text: pack.title.toUpperCase(),
            bold: true,
            font: "Arial",
            size: 30,
            color: "123B6D",
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: [
              pack.studentName ? `Học sinh: ${pack.studentName}` : null,
              `Ngày: ${pack.sessionDate}`,
              `Gia sư: ${pack.tutorName}`,
            ]
              .filter(Boolean)
              .join("   |   "),
            italics: true,
            font: "Arial",
            size: 20,
            color: "475569",
          }),
        ],
      })
    );

    // 1. Tóm tắt 1 phút
    if (pack.summaryBullets.length > 0) {
      children.push(
        ...calloutParagraphs(
          "1. TÓM TẮT 1 PHÚT — TRỌNG TÂM BUỔI HỌC",
          pack.summaryBullets.map((b) => `• ${b}`),
          "123B6D",
          "EEF3F9"
        )
      );
    }

    // 2. Nhóm công thức siêu nhớ
    if (pack.formulaGroups.length > 0) {
      children.push(headingParagraph("2. SỔ TAY CÔNG THỨC SIÊU NHỚ"));
      for (const group of pack.formulaGroups) {
        children.push(
          new Paragraph({
            spacing: { before: 160, after: 60 },
            children: [
              new TextRun({
                text: `▸ ${group.topic}`,
                bold: true,
                font: "Arial",
                size: 24,
                color: "0369A1",
              }),
            ],
          })
        );
        if (group.mnemonic) {
          children.push(
            ...calloutParagraphs("Mẹo nhớ nhanh:", [group.mnemonic], "D97706", "FFFBEB")
          );
        }
        for (const item of group.items) {
          children.push(
            new Paragraph({
              spacing: { before: 90, after: 30 },
              indent: { left: 160 },
              children: [
                new TextRun({
                  text: `${item.name}: `,
                  bold: true,
                  font: "Arial",
                  size: 21,
                  color: "123B6D",
                }),
                new TextRun({
                  text: cleanMathForOffice(item.latex),
                  bold: true,
                  font: "Arial",
                  size: 21,
                  color: "0F172A",
                }),
              ],
            })
          );
          if (item.tip) {
            children.push(
              new Paragraph({
                spacing: { before: 0, after: 60 },
                indent: { left: 260 },
                children: [
                  new TextRun({
                    text: `→ ${cleanMathForOffice(item.tip)}`,
                    italics: true,
                    font: "Arial",
                    size: 19,
                    color: "475569",
                  }),
                ],
              })
            );
          }
        }
      }
    }

    // 3. Bảng so sánh song song
    for (const tbl of pack.comparisonTables) {
      children.push(headingParagraph(`3. ${tbl.title.toUpperCase()}`));
      const headerRow = new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: "auto", fill: "123B6D" },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Tiêu chí", bold: true, color: "FFFFFF", font: "Arial", size: 20 }),
                ],
              }),
            ],
          }),
          ...tbl.columns.map(
            (col) =>
              new TableCell({
                shading: { type: ShadingType.CLEAR, color: "auto", fill: "123B6D" },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({ text: cleanMathForOffice(col), bold: true, color: "FFFFFF", font: "Arial", size: 20 }),
                    ],
                  }),
                ],
              })
          ),
        ],
      });

      const bodyRows = tbl.rows.map(
        (r) =>
          new TableRow({
            children: [
              new TableCell({
                shading: { type: ShadingType.CLEAR, color: "auto", fill: "F8FAFC" },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: cleanMathForOffice(r.criteria),
                        bold: true,
                        font: "Arial",
                        size: 20,
                        color: "1E293B",
                      }),
                    ],
                  }),
                ],
              }),
              ...r.values.map(
                (v) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: cleanMathForOffice(v),
                            font: "Arial",
                            size: 20,
                            color: "0F172A",
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            ],
          })
      );

      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [headerRow, ...bodyRows],
        })
      );
    }

    // 4. Sơ đồ nhận diện dạng bài
    for (const flow of pack.decisionFlows) {
      children.push(headingParagraph(`4. ${flow.title.toUpperCase()}`));
      flow.cases.forEach((c, idx) => {
        children.push(
          ...calloutParagraphs(
            `Dạng ${idx + 1} (${c.badge}): ${c.pattern}`,
            [
              `Cách xử lý: ${c.method}`,
              ...c.steps.map((s, si) => `  Bước ${si + 1}: ${s}`),
              ...(c.miniExample ? [`Ví dụ nhanh: ${c.miniExample}`] : []),
            ],
            "059669",
            "ECFDF5"
          )
        );
      });
    }

    // 5. Cảnh báo bẫy hay sai
    if (pack.mistakeAlerts.length > 0) {
      children.push(headingParagraph("5. CẢNH BÁO BẪY HAY SAI"));
      for (const m of pack.mistakeAlerts) {
        children.push(
          ...calloutParagraphs(
            `[${m.topic}]`,
            [`❌ Hay sai: ${m.wrong}`, `✅ Đúng phải là: ${m.right}`, `Giải thích: ${m.reason}`],
            "E11D48",
            "FFF1F2"
          )
        );
      }
    }

    // 6. Checklist & Bài tập về nhà
    if (pack.checklist.length > 0) {
      children.push(headingParagraph("6. CHECKLIST TỰ KIỂM TRA ĐÃ THUỘC"));
      for (const item of pack.checklist) {
        children.push(
          new Paragraph({
            spacing: { before: 40, after: 40 },
            indent: { left: 160 },
            children: [
              new TextRun({
                text: `☐  ${cleanMathForOffice(item)}`,
                font: "Arial",
                size: 21,
                color: "1E293B",
              }),
            ],
          })
        );
      }
    }

    if (pack.homework?.trim()) {
      children.push(
        ...calloutParagraphs(
          "BÀI TẬP & DẶN DÒ VỀ NHÀ",
          pack.homework.split(/\r?\n/).filter(Boolean),
          "1D4ED8",
          "EFF6FF"
        )
      );
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: { margin: { top: 900, bottom: 900, left: 900, right: 900 } },
          },
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: `Phiếu Ghi Nhớ • ${pack.tutorName} • Toán 11 KNTT`,
                      font: "Arial",
                      size: 17,
                      color: "94A3B8",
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
                    new TextRun({ text: "Trang ", font: "Arial", size: 17, color: "64748B" }),
                    new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 17, color: "64748B" }),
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
    const filename = `phieu-ghi-nho-${slugifyFilename(row.title).slice(0, 60)}.docx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("POST /api/export/memory-pack-docx error:", err);
    return NextResponse.json({ error: "Không thể xuất file Word." }, { status: 500 });
  }
}
