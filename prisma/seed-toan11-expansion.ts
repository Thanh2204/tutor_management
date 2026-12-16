import { PrismaClient } from "@prisma/client";
import { CHAPTER_DOMAINS } from "./content-toan11/types";
import { CH1_MATH_TYPES } from "./content-toan11/ch1";
import { CH2_MATH_TYPES } from "./content-toan11/ch2";
import { CH3_MATH_TYPES } from "./content-toan11/ch3";
import { CH4_MATH_TYPES } from "./content-toan11/ch4";
import { CH5_MATH_TYPES } from "./content-toan11/ch5";
import { CH6_MATH_TYPES } from "./content-toan11/ch6";
import { CH7_MATH_TYPES } from "./content-toan11/ch7";
import { CH8_MATH_TYPES } from "./content-toan11/ch8";
import { CH9_MATH_TYPES } from "./content-toan11/ch9";
import { TOAN_11_REFERENCES } from "./content-toan11/references";
import { buildExpandedToan11Questions } from "./content-toan11/question-generator";
import { THEORY_HK1_SEEDS } from "./content-toan11/theory-hk1";
import { THEORY_HK2_SEEDS } from "./content-toan11/theory-hk2";
import { HK1_QUESTIONS_CH1_CH2 } from "./content-toan11/hk1-q-ch1-ch2";
import { HK1_QUESTIONS_CH3_CH4 } from "./content-toan11/hk1-q-ch3-ch4";
import { HK1_QUESTIONS_CH5 } from "./content-toan11/hk1-q-ch5";
import { HK1_QUESTIONS_EXTRA } from "./content-toan11/hk1-q-extra";

const prisma = new PrismaClient();

function normalizeText(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

async function main() {
  console.log("=== BẮT ĐẦU MỞ RỘNG KHO HỌC LIỆU TOÁN 11 KNTT ===");

  // 1. Cập nhật phân loại mạch kiến thức (domain) cho toàn bộ các chương Toán 11
  for (const [code, domain] of Object.entries(CHAPTER_DOMAINS)) {
    await prisma.chapter.updateMany({
      where: { code },
      data: { domain },
    });
  }

  const chapters = await prisma.chapter.findMany({ select: { id: true, code: true } });
  const lessons = await prisma.lesson.findMany({ select: { id: true, code: true } });
  const chapterByCode = new Map(chapters.map((c) => [c.code, c.id]));
  const lessonByCode = new Map(lessons.map((l) => [l.code, l.id]));

  // 2. Nạp toàn bộ hệ thống Dạng toán đầy đủ cho 33 bài học
  const allMathTypes = [
    ...CH1_MATH_TYPES,
    ...CH2_MATH_TYPES,
    ...CH3_MATH_TYPES,
    ...CH4_MATH_TYPES,
    ...CH5_MATH_TYPES,
    ...CH6_MATH_TYPES,
    ...CH7_MATH_TYPES,
    ...CH8_MATH_TYPES,
    ...CH9_MATH_TYPES,
  ];

  let mtUpserted = 0;
  for (let i = 0; i < allMathTypes.length; i++) {
    const mt = allMathTypes[i];
    const lessonId = lessonByCode.get(mt.lessonCode);
    if (!lessonId) continue;

    await prisma.mathType.upsert({
      where: { code: mt.code },
      update: {
        name: mt.name,
        recognitionSigns: mt.recognitionSigns,
        method: mt.method,
        formulas: JSON.stringify(mt.formulas),
        solvingSteps: JSON.stringify(mt.solvingSteps),
        basicExample: JSON.stringify(mt.basicExample),
        appliedExample: JSON.stringify(mt.appliedExample ?? { problem: "", solution: "" }),
        advancedExample: JSON.stringify(mt.advancedExample ?? { problem: "", solution: "" }),
        tips: mt.tips,
        commonMistakes: mt.commonMistakes,
        difficultyScope: mt.difficultyScope,
      },
      create: {
        lessonId,
        code: mt.code,
        name: mt.name,
        recognitionSigns: mt.recognitionSigns,
        method: mt.method,
        formulas: JSON.stringify(mt.formulas),
        solvingSteps: JSON.stringify(mt.solvingSteps),
        basicExample: JSON.stringify(mt.basicExample),
        appliedExample: JSON.stringify(mt.appliedExample ?? { problem: "", solution: "" }),
        advancedExample: JSON.stringify(mt.advancedExample ?? { problem: "", solution: "" }),
        tips: mt.tips,
        commonMistakes: mt.commonMistakes,
        difficultyScope: mt.difficultyScope,
        orderIndex: i + 1,
      },
    });
    mtUpserted++;
  }

  // Cập nhật tips & commonMistakes cho 3 dạng toán cũ từ seed ban đầu
  await prisma.mathType.updateMany({
    where: { code: "DT-T11-B04-01" },
    data: {
      tips: "Luôn vẽ nhanh đường tròn lượng giác để kiểm tra số điểm ngọn trên [0; 2π] và đối chiếu điều kiện xác định.",
      commonMistakes: "Viết lẫn lộn độ và radian trong cùng một họ nghiệm (VD: 30° + k2π).",
      difficultyScope: "Nhận biết – Vận dụng cao",
    },
  });
  await prisma.mathType.updateMany({
    where: { code: "DT-T11-B06-01" },
    data: {
      tips: "Chuyển toàn bộ các số hạng về u₁ và d rồi giải hệ phương trình bậc nhất hai ẩn.",
      commonMistakes: "Viết nhầm u_n = u_1 + nd thay vì u_1 + (n - 1)d.",
      difficultyScope: "Nhận biết – Vận dụng",
    },
  });
  await prisma.mathType.updateMany({
    where: { code: "DT-T11-B32-01" },
    data: {
      tips: "Hỏi ngay 'bên trong có phải chỉ là x không?' — nếu là u(x) thì bắt buộc nhân thêm u'.",
      commonMistakes: "Quên nhân u' khi đạo hàm hàm hợp (VD: (sin 3x)' = cos 3x).",
      difficultyScope: "Nhận biết – Vận dụng",
    },
  });

  // 3. Nạp nguồn tài liệu tham khảo thật (ReferenceMaterial — kiểm tra chống trùng theo title)
  const existingRefsList = await prisma.referenceMaterial.findMany({ select: { title: true } });
  const seenRefTitles = new Set(existingRefsList.map((r) => normalizeText(r.title)));
  for (const ref of TOAN_11_REFERENCES) {
    if (seenRefTitles.has(normalizeText(ref.title))) continue;
    await prisma.referenceMaterial.create({
      data: {
        chapterId: ref.chapterCode ? chapterByCode.get(ref.chapterCode) ?? null : null,
        lessonId: ref.lessonCode ? lessonByCode.get(ref.lessonCode) ?? null : null,
        title: ref.title,
        sourceName: ref.sourceName,
        url: ref.url,
        materialType: ref.materialType,
        description: ref.description,
      },
    });
    seenRefTitles.add(normalizeText(ref.title));
  }

  // 3b. Nạp Ngân hàng Lý thuyết & Bảng công thức cho toàn bộ 33 bài Toán 11 (HK1 + HK2)
  const allTheorySeeds = [...THEORY_HK1_SEEDS, ...THEORY_HK2_SEEDS];
  const existingKnowledge = await prisma.knowledgeContent.findMany({
    select: { lessonId: true, title: true },
  });
  const seenKnowledge = new Set(
    existingKnowledge.map((k) => `${k.lessonId}::${normalizeText(k.title)}`)
  );
  let kcInserted = 0;
  for (const kc of allTheorySeeds) {
    const lessonId = lessonByCode.get(kc.lessonCode);
    if (!lessonId) continue;
    const key = `${lessonId}::${normalizeText(kc.title)}`;
    if (seenKnowledge.has(key)) continue;
    await prisma.knowledgeContent.create({
      data: {
        lessonId,
        sectionType: kc.sectionType,
        title: kc.title,
        content: kc.content,
        tutorNote: kc.tutorNote ?? "",
        orderIndex: kc.orderIndex,
      },
    });
    seenKnowledge.add(key);
    kcInserted++;
  }

  // 4. Nạp Ngân hàng bài tập mở rộng (có kiểm tra chống trùng nội dung)
  const mathTypesInDb = await prisma.mathType.findMany({ select: { id: true, code: true } });
  const mtByCode = new Map(mathTypesInDb.map((m) => [m.code, m.id]));

  const existingQuestions = await prisma.question.findMany({ select: { code: true, content: true } });
  const seenCodes = new Set(existingQuestions.map((q) => q.code));
  const seenContents = new Set(existingQuestions.map((q) => normalizeText(q.content)));

  const expandedQuestions = [
    ...buildExpandedToan11Questions(),
    ...HK1_QUESTIONS_CH1_CH2,
    ...HK1_QUESTIONS_CH3_CH4,
    ...HK1_QUESTIONS_CH5,
    ...HK1_QUESTIONS_EXTRA,
  ];
  let qInserted = 0;

  for (const q of expandedQuestions) {
    const lessonId = lessonByCode.get(q.lessonCode);
    if (!lessonId) continue;
    if (seenCodes.has(q.code) || seenContents.has(normalizeText(q.content))) continue;

    await prisma.question.create({
      data: {
        code: q.code,
        lessonId,
        mathTypeId: q.mathTypeCode ? mtByCode.get(q.mathTypeCode) ?? null : null,
        content: q.content,
        difficulty: q.difficulty,
        questionType: q.questionType,
        correctAnswer: q.correctAnswer,
        stepByStepSolution: q.stepByStepSolution,
        appliedFormulas: JSON.stringify(q.appliedFormulas),
        solvingMethod: q.solvingMethod,
        distractorAnalysis: q.distractorAnalysis ?? "",
        errorNote: q.errorNote ?? "",
        estimatedMinutes: q.estimatedMinutes,
        source: q.source,
        sourceUrl: q.sourceUrl ?? "",
        isSystemAuthored: q.isSystemAuthored,
        aiStatus: "APPROVED",
        isImportant: q.isImportant ?? false,
        answers: {
          create: (q.answers ?? []).map((a, idx) => ({
            label: a.label,
            content: a.content,
            isCorrect: a.isCorrect,
            explanation: "",
            orderIndex: idx,
          })),
        },
      },
    });
    seenCodes.add(q.code);
    seenContents.add(normalizeText(q.content));
    qInserted++;
  }

  const [finalMt, finalKc, finalQ, finalRef] = await Promise.all([
    prisma.mathType.count(),
    prisma.knowledgeContent.count(),
    prisma.question.count(),
    prisma.referenceMaterial.count(),
  ]);

  console.log(
    `Hoàn tất! Dạng toán: ${finalMt} (cập nhật ${mtUpserted}), Lý thuyết mới: +${kcInserted} (Tổng: ${finalKc}), Câu hỏi mới: +${qInserted} (Tổng: ${finalQ}), Nguồn tham khảo: ${finalRef}.`
  );
}

main()
  .catch((e) => {
    console.error("Lỗi khi mở rộng dữ liệu Toán 11:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
