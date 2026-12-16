import { NextRequest, NextResponse } from "next/server";
import PptxGenJS from "pptxgenjs";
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lessonId = String(body.lessonId || "");
    const scope = (body.scope || "FULL_LESSON") as ExportScope;
    const template = (body.template || "NAVY_SGK") as ExportTemplate;

    if (!lessonId) {
      return NextResponse.json({ error: "Thiếu lessonId để xuất PowerPoint." }, { status: 400 });
    }

    const bundle = await loadLessonExportBundle(lessonId, scope);
    if (!bundle) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    const theme = EXPORT_TEMPLATE_THEMES[template] ?? EXPORT_TEMPLATE_THEMES.NAVY_SGK;
    const pptx = new PptxGenJS();
    pptx.layout = "LAYOUT_16x9";
    pptx.author = bundle.tutorName;
    pptx.subject = "Toán 11 — Kết nối tri thức với cuộc sống";
    pptx.title = `${bundle.primaryLesson.lessonNumber}. ${bundle.primaryLesson.title}`;

    // Slide 1: Bìa bài giảng
    const cover = pptx.addSlide();
    cover.background = { color: theme.primaryHex };
    cover.addShape(pptx.ShapeType.rect, {
      x: 0.6,
      y: 0.6,
      w: 0.12,
      h: 4.4,
      fill: { color: theme.accentHex },
    });
    cover.addText("TOÁN 11 • KẾT NỐI TRI THỨC VỚI CUỘC SỐNG", {
      x: 0.95,
      y: 0.9,
      w: 8.5,
      h: 0.5,
      fontFace: "Arial",
      fontSize: 14,
      bold: true,
      color: "BAE6FD",
    });
    cover.addText(
      scope === "CHAPTER_REVIEW"
        ? `Ôn tập Chương ${bundle.chapterRoman}: ${bundle.chapterTitle}`
        : `${bundle.primaryLesson.lessonNumber}. ${bundle.primaryLesson.title}`,
      {
        x: 0.95,
        y: 1.6,
        w: 8.5,
        h: 1.6,
        fontFace: "Arial",
        fontSize: 32,
        bold: true,
        color: "FFFFFF",
      }
    );
    cover.addText(
      `${bundle.semesterName} (${bundle.volumeName})  |  ${EXPORT_SCOPE_LABELS[scope]}\nBiên soạn: ${bundle.tutorName}  •  Năm học ${bundle.schoolYear}`,
      {
        x: 0.95,
        y: 3.7,
        w: 8.5,
        h: 1.0,
        fontFace: "Arial",
        fontSize: 14,
        color: "E2E8F0",
      }
    );

    const addHeader = (slide: PptxGenJS.Slide, heading: string, tag: string) => {
      slide.background = { color: "F7F9FC" };
      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 10,
        h: 0.85,
        fill: { color: theme.primaryHex },
      });
      slide.addText(heading, {
        x: 0.5,
        y: 0.18,
        w: 7.4,
        h: 0.5,
        fontFace: "Arial",
        fontSize: 20,
        bold: true,
        color: "FFFFFF",
      });
      slide.addText(tag, {
        x: 7.9,
        y: 0.22,
        w: 1.7,
        h: 0.4,
        align: "right",
        fontFace: "Arial",
        fontSize: 11,
        color: "BAE6FD",
      });
    };

    for (const lesson of bundle.lessons) {
      // Slide Mục tiêu & Kiến thức trọng tâm
      if (lesson.objectives.length > 0 || lesson.keyKnowledge.length > 0) {
        const s = pptx.addSlide();
        addHeader(s, `${lesson.lessonNumber}. Mục tiêu & Trọng tâm`, lesson.code);
        const bullets: string[] = [
          ...lesson.objectives.map((o) => `• [Mục tiêu] ${cleanMathForOffice(o)}`),
          ...lesson.keyKnowledge.map((k) => `• [Trọng tâm] ${cleanMathForOffice(k)}`),
        ];
        s.addText(bullets.join("\n\n"), {
          x: 0.6,
          y: 1.15,
          w: 8.8,
          h: 4.1,
          fontFace: "Arial",
          fontSize: 15,
          color: "1E293B",
          valign: "top",
        });
      }

      // Slide Công thức quan trọng
      if (lesson.importantFormulas.length > 0) {
        const s = pptx.addSlide();
        addHeader(s, `${lesson.lessonNumber}. Công thức cần nhớ`, "CÔNG THỨC");
        const formulaLines = lesson.importantFormulas.map(
          (f) => `${f.name.toUpperCase()}:\n   ${cleanMathForOffice(f.latex)}${f.note ? `  (${f.note})` : ""}`
        );
        s.addShape(pptx.ShapeType.roundRect, {
          x: 0.55,
          y: 1.15,
          w: 8.9,
          h: 4.0,
          fill: { color: "FFFFFF" },
          line: { color: theme.accentHex, width: 1.5 },
        });
        s.addText(formulaLines.join("\n\n"), {
          x: 0.8,
          y: 1.35,
          w: 8.4,
          h: 3.6,
          fontFace: "Arial",
          fontSize: 15,
          color: "0F172A",
          valign: "top",
        });
      }

      // Slides Lý thuyết
      for (const kc of lesson.knowledgeContents) {
        const s = pptx.addSlide();
        addHeader(s, kc.title, "LÝ THUYẾT");
        s.addText(cleanMathForOffice(kc.content), {
          x: 0.6,
          y: 1.15,
          w: 8.8,
          h: 4.1,
          fontFace: "Arial",
          fontSize: 15,
          color: "1E293B",
          valign: "top",
        });
      }

      // Slides Dạng toán
      lesson.mathTypes.forEach((mt, idx) => {
        const s = pptx.addSlide();
        addHeader(s, `Dạng ${idx + 1}: ${mt.name}`, "DẠNG TOÁN");
        const parts: string[] = [];
        if (mt.recognitionSigns) parts.push(`Dấu hiệu: ${cleanMathForOffice(mt.recognitionSigns)}`);
        if (mt.method) parts.push(`Phương pháp: ${cleanMathForOffice(mt.method)}`);
        if (mt.solvingSteps.length > 0) {
          parts.push(`Các bước giải:\n${mt.solvingSteps.map((st) => `  - ${cleanMathForOffice(st)}`).join("\n")}`);
        }
        if (mt.basicExample.problem) {
          parts.push(`Ví dụ minh họa: ${cleanMathForOffice(mt.basicExample.problem)}`);
        }
        s.addText(parts.join("\n\n"), {
          x: 0.6,
          y: 1.15,
          w: 8.8,
          h: 4.1,
          fontFace: "Arial",
          fontSize: 14,
          color: "1E293B",
          valign: "top",
        });
      });

      // Slides Câu hỏi luyện tập (nếu chọn phạm vi có bài tập)
      if (
        ["FULL_LESSON", "EXERCISES_ONLY", "EXERCISES_WITH_SOLUTIONS", "CHAPTER_REVIEW"].includes(
          scope
        )
      ) {
        lesson.questions.slice(0, 6).forEach((q, idx) => {
          const s = pptx.addSlide();
          addHeader(s, `Câu hỏi luyện tập ${idx + 1}`, q.code);
          const lines = [
            cleanMathForOffice(q.content),
            "",
            ...q.answers.map((a) => `${a.label}. ${cleanMathForOffice(a.content)}`),
          ];
          if (scope !== "EXERCISES_ONLY") {
            lines.push("", `Đáp án đúng: ${cleanMathForOffice(q.correctAnswer)}`);
          }
          s.addText(lines.join("\n"), {
            x: 0.6,
            y: 1.15,
            w: 8.8,
            h: 4.1,
            fontFace: "Arial",
            fontSize: 15,
            color: "0F172A",
            valign: "top",
          });
        });
      }
    }

    const arrayBuf = (await pptx.write({ outputType: "nodebuffer" })) as Buffer;
    const filename = `${slugifyFilename(`${bundle.primaryLesson.code}-${scope}`)}.pptx`;

    await Promise.all([
      prisma.teachingMaterial.create({
        data: {
          lessonId,
          title: `Slide ${bundle.primaryLesson.lessonNumber} — ${EXPORT_SCOPE_LABELS[scope]}`,
          format: "PPTX",
          templateName: theme.name,
          scope,
          filePath: filename,
        },
      }),
      prisma.personalDocument.create({
        data: {
          title: `Slide ${bundle.primaryLesson.lessonNumber}. ${bundle.primaryLesson.title}`,
          category: "Slide bài giảng",
          fileType: "PPTX",
          fileSize: `${Math.max(1, Math.round(arrayBuf.length / 1024))} KB`,
          filePath: filename,
          description: `Xuất PowerPoint từ Kho kiến thức Toán 11 KNTT · Template: ${theme.name}`,
          tags: JSON.stringify([bundle.primaryLesson.code, "PPTX", scope]),
        },
      }),
    ]);

    return new NextResponse(new Uint8Array(arrayBuf), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("POST /api/export/pptx error:", err);
    return NextResponse.json({ error: "Lỗi khi tạo file PowerPoint (.pptx)." }, { status: 500 });
  }
}
