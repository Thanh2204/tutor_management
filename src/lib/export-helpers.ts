import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export type ExportScope =
  | "FULL_LESSON"
  | "THEORY_ONLY"
  | "THEORY_AND_EXAMPLES"
  | "MATH_TYPES"
  | "EXERCISES_ONLY"
  | "EXERCISES_WITH_SOLUTIONS"
  | "CHAPTER_REVIEW";

export type ExportTemplate = "NAVY_SGK" | "ACADEMIC_MINIMAL" | "SKY_MODERN";

export const EXPORT_SCOPE_LABELS: Record<ExportScope, string> = {
  FULL_LESSON: "Toàn bộ bài học",
  THEORY_ONLY: "Chỉ lý thuyết & công thức",
  THEORY_AND_EXAMPLES: "Lý thuyết kèm ví dụ",
  MATH_TYPES: "Tổng hợp các dạng toán",
  EXERCISES_ONLY: "Bài tập riêng (phiếu giao HS)",
  EXERCISES_WITH_SOLUTIONS: "Bài tập kèm đáp án & lời giải",
  CHAPTER_REVIEW: "Tài liệu ôn tập toàn chương",
};

export const EXPORT_TEMPLATE_THEMES: Record<
  ExportTemplate,
  { name: string; primaryHex: string; accentHex: string; softBgHex: string }
> = {
  NAVY_SGK: {
    name: "Chuẩn SGK Hiện đại (Navy)",
    primaryHex: "123B6D",
    accentHex: "38A3E8",
    softBgHex: "EEF3F9",
  },
  ACADEMIC_MINIMAL: {
    name: "Học thuật Tối giản",
    primaryHex: "1E293B",
    accentHex: "475569",
    softBgHex: "F1F5F9",
  },
  SKY_MODERN: {
    name: "Giảng dạy Trực quan (Sky)",
    primaryHex: "0369A1",
    accentHex: "7C3AED",
    softBgHex: "F0F9FF",
  },
};

const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "+": "₊",
  "-": "₋",
  "=": "₌",
  "(": "₍",
  ")": "₎",
  a: "ₐ",
  e: "ₑ",
  h: "ₕ",
  i: "ᵢ",
  j: "ⱼ",
  k: "ₖ",
  l: "ₗ",
  m: "ₘ",
  n: "ₙ",
  o: "ₒ",
  p: "ₚ",
  r: "ᵣ",
  s: "ₛ",
  t: "ₜ",
  u: "ᵤ",
  v: "ᵥ",
  x: "ₓ",
};

const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "+": "⁺",
  "-": "⁻",
  "=": "⁼",
  "(": "⁽",
  ")": "⁾",
  n: "ⁿ",
  i: "ⁱ",
  x: "ˣ",
};

function toUnicodeSubscript(expr: string): string {
  const chars = [...expr.replace(/\s+/g, "")];
  if (chars.length > 0 && chars.every((c) => SUBSCRIPT_MAP[c])) {
    return chars.map((c) => SUBSCRIPT_MAP[c]).join("");
  }
  return `_${expr}`;
}

function toUnicodeSuperscript(expr: string): string {
  const chars = [...expr.replace(/\s+/g, "")];
  if (chars.length > 0 && chars.every((c) => SUPERSCRIPT_MAP[c])) {
    return chars.map((c) => SUPERSCRIPT_MAP[c]).join("");
  }
  return `^(${expr})`;
}

/**
 * Chuyển đổi công thức LaTeX sang ký hiệu toán học Unicode gọn đẹp khi xuất Word/PowerPoint.
 */
export function cleanMathForOffice(raw: string): string {
  if (!raw) return "";
  let s = raw
    .replace(/\$\$/g, "")
    .replace(/\$/g, "")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\mathbb\{R\}/g, "ℝ")
    .replace(/\\mathbb\{N\}/g, "ℕ")
    .replace(/\\mathbb\{Z\}/g, "ℤ")
    .replace(/\\mathbb\{Q\}/g, "ℚ")
    .replace(/\\overrightarrow\{([^}]*)\}/g, "vt($1)")
    .replace(/\\vec\{([^}]*)\}/g, "vt($1)")
    .replace(/\\widehat\{([^}]*)\}/g, "góc $1")
    .replace(/\\overline\{([^}]*)\}/g, "¬($1)")
    .replace(/\\d?frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\left/g, "")
    .replace(/\\right/g, "")
    .replace(/\\begin\{cases\}/g, "{ ")
    .replace(/\\end\{cases\}/g, " }")
    .replace(/\\\\/g, "; ")
    .replace(/\\Leftrightarrow|\\iff/g, "⇔")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\to\b/g, "→")
    .replace(/\\infty/g, "∞")
    .replace(/\\forall/g, "∀")
    .replace(/\\exists/g, "∃")
    .replace(/\\cap/g, "∩")
    .replace(/\\cup/g, "∪")
    .replace(/\\setminus/g, "\\")
    .replace(/\\subset/g, "⊂")
    .replace(/\\notin/g, "∉")
    .replace(/\\in/g, "∈")
    .replace(/\\emptyset/g, "∅")
    .replace(/\\le/g, "≤")
    .replace(/\\ge/g, "≥")
    .replace(/\\ne/g, "≠")
    .replace(/\\cdot/g, "·")
    .replace(/\\times/g, "×")
    .replace(/\\dots/g, "...")
    .replace(/\\sum/g, "Σ")
    .replace(/\\lim/g, "lim")
    .replace(/\\log/g, "log")
    .replace(/\\ln/g, "ln")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\Omega/g, "Ω")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\pi/g, "π")
    .replace(/\\triangle/g, "Δ")
    .replace(/\^\\circ/g, "°")
    .replace(/\\sin/g, "sin")
    .replace(/\\cos/g, "cos")
    .replace(/\\tan/g, "tan")
    .replace(/\\cot/g, "cot")
    .replace(/\\quad|\\qquad|\\,|\\;/g, " ")
    .replace(/\\mid/g, "|")
    .replace(/\\\{/g, "{")
    .replace(/\\\}/g, "}")
    .replace(/\*\*/g, "")
    // Chuyển chỉ số dưới: a_{i+1}, a_i, u_n, Q_1 -> aᵢ₊₁, aᵢ, uₙ, Q₁
    .replace(/_\{([^{}]+)\}/g, (_, sub) => toUnicodeSubscript(sub))
    .replace(/(?<=[A-Za-z0-9)\]])_([A-Za-z0-9])(?![A-Za-z0-9_])/g, (_, sub) => toUnicodeSubscript(sub))
    // Chuyển số mũ: x^{2}, a^n -> x², aⁿ
    .replace(/\^\{([^{}]+)\}/g, (_, sup) => toUnicodeSuperscript(sup))
    .replace(/(?<=[A-Za-z0-9)\]])\^([A-Za-z0-9+-])(?![A-Za-z0-9_])/g, (_, sup) => toUnicodeSuperscript(sup))
    .replace(/\s{2,}/g, " ")
    .trim();

  // Clean minor braces left over
  s = s.replace(/\{([^{}]{1,4})\}/g, "$1");
  return s;
}

export function slugifyFilename(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

const LESSON_EXPORT_INCLUDE = {
  knowledgeContents: { orderBy: { orderIndex: "asc" as const } },
  mathTypes: { orderBy: { orderIndex: "asc" as const } },
  questions: {
    include: { answers: { orderBy: { orderIndex: "asc" as const } } },
    orderBy: { createdAt: "asc" as const },
  },
};

export async function loadLessonExportBundle(lessonId: string, scope: ExportScope) {
  const [tutor, primaryLesson] = await Promise.all([
    prisma.user.findFirst(),
    prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: { include: { semester: true } },
        ...LESSON_EXPORT_INCLUDE,
      },
    }),
  ]);

  if (!primaryLesson) return null;

  const rawLessons =
    scope === "CHAPTER_REVIEW"
      ? await prisma.lesson.findMany({
          where: { chapterId: primaryLesson.chapterId },
          orderBy: { orderIndex: "asc" },
          include: LESSON_EXPORT_INCLUDE,
        })
      : [primaryLesson];

  const lessons = rawLessons.map((l) => ({
    id: l.id,
    code: l.code,
    lessonNumber: l.lessonNumber,
    title: l.title,
    summary: l.summary,
    objectives: safeJsonParse<string[]>(l.objectives, []),
    keyKnowledge: safeJsonParse<string[]>(l.keyKnowledge, []),
    importantFormulas: safeJsonParse<Array<{ name: string; latex: string; note?: string }>>(
      l.importantFormulas,
      []
    ),
    commonMistakes: safeJsonParse<Array<{ mistake: string; correction: string }>>(
      l.commonMistakes,
      []
    ),
    tutorNotes: l.tutorNotes,
    knowledgeContents: l.knowledgeContents,
    mathTypes: l.mathTypes.map((mt) => ({
      id: mt.id,
      name: mt.name,
      recognitionSigns: mt.recognitionSigns,
      method: mt.method,
      formulas: safeJsonParse<string[]>(mt.formulas, []),
      solvingSteps: safeJsonParse<string[]>(mt.solvingSteps, []),
      basicExample: safeJsonParse<{ problem: string; solution: string }>(mt.basicExample, {
        problem: "",
        solution: "",
      }),
      appliedExample: safeJsonParse<{ problem: string; solution: string }>(mt.appliedExample, {
        problem: "",
        solution: "",
      }),
      advancedExample: safeJsonParse<{ problem: string; solution: string }>(mt.advancedExample, {
        problem: "",
        solution: "",
      }),
    })),
    questions: l.questions,
  }));

  return {
    tutorName: tutor?.fullName ?? "Gia sư Toán 11",
    schoolYear: tutor?.schoolYear ?? "2025–2026",
    semesterName: primaryLesson.chapter.semester.name,
    volumeName: primaryLesson.chapter.semester.volumeName,
    chapterRoman: primaryLesson.chapter.romanNumber,
    chapterTitle: primaryLesson.chapter.title,
    primaryLesson,
    lessons,
  };
}
