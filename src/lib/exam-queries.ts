import { prisma } from "@/lib/prisma";

export async function getEnrichedExams() {
  const exams = await prisma.exam.findMany({
    include: {
      semester: { select: { id: true, name: true } },
      questions: {
        orderBy: { orderIndex: "asc" },
        include: {
          question: {
            include: {
              answers: { orderBy: { orderIndex: "asc" } },
              lesson: {
                select: {
                  id: true,
                  code: true,
                  lessonNumber: true,
                  title: true,
                  keyKnowledge: true,
                  importantFormulas: true,
                  chapter: { select: { romanNumber: true, title: true } },
                },
              },
              mathType: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                  recognitionSigns: true,
                  method: true,
                  formulas: true,
                  tips: true,
                  commonMistakes: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Gom tất cả lessonId liên quan để lấy câu hỏi tương tự trong 1 truy vấn duy nhất
  const lessonIds = new Set<string>();
  for (const ex of exams) {
    for (const eq of ex.questions) {
      lessonIds.add(eq.question.lessonId);
    }
  }

  const candidatePool =
    lessonIds.size > 0
      ? await prisma.question.findMany({
          where: {
            lessonId: { in: Array.from(lessonIds) },
            aiStatus: "APPROVED",
          },
          select: {
            id: true,
            code: true,
            lessonId: true,
            mathTypeId: true,
            content: true,
            imageUrl: true,
            difficulty: true,
            questionType: true,
            correctAnswer: true,
            stepByStepSolution: true,
            answers: {
              orderBy: { orderIndex: "asc" },
              select: { label: true, content: true, isCorrect: true },
            },
          },
          orderBy: [{ isImportant: "desc" }, { createdAt: "desc" }],
        })
      : [];

  // Index theo mathTypeId và lessonId
  const byMathType = new Map<string, typeof candidatePool>();
  const byLesson = new Map<string, typeof candidatePool>();
  for (const c of candidatePool) {
    if (c.mathTypeId) {
      const list = byMathType.get(c.mathTypeId) ?? [];
      list.push(c);
      byMathType.set(c.mathTypeId, list);
    }
    const lList = byLesson.get(c.lessonId) ?? [];
    lList.push(c);
    byLesson.set(c.lessonId, lList);
  }

  return exams.map((ex) => {
    const examQuestionIds = new Set(ex.questions.map((eq) => eq.question.id));

    return {
      ...ex,
      questions: ex.questions.map((eq) => {
        const q = eq.question;
        const picked: typeof candidatePool = [];
        const pickedIds = new Set<string>();

        // Ưu tiên 1: Cùng dạng toán (mathTypeId), không trùng câu trong đề hiện tại
        if (q.mathTypeId) {
          for (const c of byMathType.get(q.mathTypeId) ?? []) {
            if (!examQuestionIds.has(c.id) && !pickedIds.has(c.id)) {
              picked.push(c);
              pickedIds.add(c.id);
              if (picked.length >= 3) break;
            }
          }
        }

        // Ưu tiên 2: Cùng bài học (lessonId) nếu chưa đủ 3 câu
        if (picked.length < 3) {
          for (const c of byLesson.get(q.lessonId) ?? []) {
            if (!examQuestionIds.has(c.id) && !pickedIds.has(c.id)) {
              picked.push(c);
              pickedIds.add(c.id);
              if (picked.length >= 3) break;
            }
          }
        }

        return {
          ...eq,
          question: {
            ...q,
            similarQuestions: picked,
          },
        };
      }),
    };
  });
}
