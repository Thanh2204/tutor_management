"use client";

import React from "react";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import {
  EXPORT_SCOPE_LABELS,
  EXPORT_TEMPLATE_THEMES,
  type ExportScope,
  type ExportTemplate,
} from "@/lib/export-helpers";

interface PrintLesson {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  summary: string;
  objectives: string[];
  keyKnowledge: string[];
  importantFormulas: Array<{ name: string; latex: string; note?: string }>;
  commonMistakes: Array<{ mistake: string; correction: string }>;
  knowledgeContents: Array<{ id: string; title: string; content: string; sectionType: string }>;
  mathTypes: Array<{
    id: string;
    name: string;
    recognitionSigns: string;
    method: string;
    formulas: string[];
    solvingSteps: string[];
    basicExample: { problem: string; solution: string };
    appliedExample: { problem: string; solution: string };
    advancedExample: { problem: string; solution: string };
  }>;
  questions: Array<{
    id: string;
    code: string;
    content: string;
    correctAnswer: string;
    stepByStepSolution: string;
    answers: Array<{ label: string; content: string }>;
  }>;
}

interface PrintPdfViewProps {
  tutorName: string;
  schoolYear: string;
  semesterName: string;
  volumeName: string;
  chapterRoman: string;
  chapterTitle: string;
  scope: ExportScope;
  template: ExportTemplate;
  lessons: PrintLesson[];
}

export function PrintPdfView({
  tutorName,
  schoolYear,
  semesterName,
  volumeName,
  chapterRoman,
  chapterTitle,
  scope,
  template,
  lessons,
}: PrintPdfViewProps) {
  const theme = EXPORT_TEMPLATE_THEMES[template] ?? EXPORT_TEMPLATE_THEMES.NAVY_SGK;
  const primary = `#${theme.primaryHex}`;
  const accent = `#${theme.accentHex}`;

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

  const first = lessons[0];
  const heading =
    scope === "CHAPTER_REVIEW"
      ? `ÔN TẬP CHƯƠNG ${chapterRoman}: ${chapterTitle}`
      : `${first.lessonNumber}. ${first.title}`;

  return (
    <div className="min-h-screen bg-slate-100 py-6 print:bg-white print:py-0">
      {/* Toolbar (ẩn khi in PDF) */}
      <div className="no-print mx-auto mb-5 flex max-w-[820px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
        <Link
          href="/kho-kien-thuc"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-[#123b6d]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Kho kiến thức</span>
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#123b6d] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
        >
          <Printer className="h-4 w-4" />
          <span>In / Lưu thành PDF (A4)</span>
        </button>
      </div>

      {/* Trang A4 */}
      <article className="mx-auto max-w-[820px] rounded-2xl bg-white p-10 shadow-lg print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        {/* Trang bìa gọn đẹp */}
        <header
          className="rounded-2xl p-8 text-white print:rounded-lg"
          style={{ backgroundColor: primary }}
        >
          <p className="text-[12px] font-bold tracking-widest uppercase" style={{ color: "#bae6fd" }}>
            TOÁN 11 — KẾT NỐI TRI THỨC VỚI CUỘC SỐNG
          </p>
          <h1 className="mt-3 text-[28px] leading-snug font-bold">{heading}</h1>
          <p className="mt-2 text-[14px] text-white/85">
            {semesterName} ({volumeName}) · Chương {chapterRoman}: {chapterTitle}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 border-t border-white/20 pt-4 text-[12px] text-white/80">
            <span>Phạm vi: {EXPORT_SCOPE_LABELS[scope]}</span>
            <span>•</span>
            <span>Biên soạn: {tutorName}</span>
            <span>•</span>
            <span>Năm học: {schoolYear}</span>
          </div>
        </header>

        {/* Nội dung bài */}
        <div className="mt-8 space-y-8 text-[14px] leading-relaxed text-slate-800">
          {lessons.map((lesson) => (
            <section key={lesson.id} className="space-y-5">
              {lessons.length > 1 && (
                <h2
                  className="border-b-2 pb-1.5 text-[20px] font-bold"
                  style={{ color: primary, borderColor: accent }}
                >
                  {lesson.lessonNumber}. {lesson.title}
                </h2>
              )}

              {includeTheory && (
                <>
                  {lesson.objectives.length > 0 && (
                    <div
                      className="rounded-xl border-l-4 bg-slate-50 p-4"
                      style={{ borderColor: accent }}
                    >
                      <p className="mb-1.5 text-[12px] font-bold uppercase" style={{ color: primary }}>
                        Mục tiêu cần đạt
                      </p>
                      <ul className="list-disc space-y-1 pl-5">
                        {lesson.objectives.map((o, i) => (
                          <li key={i}>
                            <MathText text={o} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {lesson.importantFormulas.length > 0 && (
                    <div
                      className="rounded-xl border-l-4 bg-[#eef3f9]/70 p-4"
                      style={{ borderColor: primary }}
                    >
                      <p className="mb-2 text-[12px] font-bold uppercase" style={{ color: primary }}>
                        Khung ghi nhớ — Công thức trọng tâm
                      </p>
                      <div className="space-y-2.5">
                        {lesson.importantFormulas.map((f, i) => (
                          <div key={i} className="rounded-lg bg-white p-3">
                            <p className="text-[12px] font-bold text-slate-700">{f.name}</p>
                            <MathFormula latex={f.latex} displayMode />
                            {f.note && (
                              <p className="text-[11px] text-slate-500">
                                <MathText text={f.note} />
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {lesson.knowledgeContents.map((kc) => (
                    <div key={kc.id} className="space-y-1.5">
                      <h3 className="text-[16px] font-bold" style={{ color: primary }}>
                        {kc.title}
                      </h3>
                      <div>
                        <MathText text={kc.content} />
                      </div>
                    </div>
                  ))}

                  {lesson.commonMistakes.length > 0 && (
                    <div className="rounded-xl border-l-4 border-rose-500 bg-rose-50/70 p-4">
                      <p className="mb-1.5 text-[12px] font-bold text-rose-700 uppercase">
                        Khung chú ý — Lỗi học sinh thường mắc
                      </p>
                      <ul className="space-y-1.5 text-[13px]">
                        {lesson.commonMistakes.map((m, i) => (
                          <li key={i}>
                            <strong className="text-rose-800">Lỗi:</strong>{" "}
                            <MathText text={m.mistake} /> → <strong>Khắc phục:</strong>{" "}
                            <MathText text={m.correction} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {includeMathTypes && lesson.mathTypes.length > 0 && (
                <div className="space-y-4">
                  <h3
                    className="border-b pb-1 text-[17px] font-bold uppercase"
                    style={{ color: primary }}
                  >
                    Hệ thống các dạng toán & phương pháp giải
                  </h3>
                  {lesson.mathTypes.map((mt, idx) => (
                    <div key={mt.id} className="space-y-2 rounded-xl border border-slate-200 p-4">
                      <p className="text-[15px] font-bold" style={{ color: primary }}>
                        Dạng {idx + 1}: <MathText text={mt.name} />
                      </p>
                      {mt.recognitionSigns && (
                        <p>
                          <strong>Dấu hiệu nhận biết:</strong>{" "}
                          <MathText text={mt.recognitionSigns} />
                        </p>
                      )}
                      {mt.method && (
                        <p>
                          <strong>Phương pháp giải:</strong> <MathText text={mt.method} />
                        </p>
                      )}
                      {mt.solvingSteps.length > 0 && (
                        <ul className="list-disc space-y-1 pl-5">
                          {mt.solvingSteps.map((st, i) => (
                            <li key={i}>
                              <MathText text={st} />
                            </li>
                          ))}
                        </ul>
                      )}
                      {[
                        { label: "Ví dụ cơ bản", ex: mt.basicExample },
                        { label: "Ví dụ vận dụng", ex: mt.appliedExample },
                        { label: "Ví dụ nâng cao", ex: mt.advancedExample },
                      ]
                        .filter((x) => x.ex.problem)
                        .map((item, i) => (
                          <div
                            key={i}
                            className="rounded-lg border-l-4 border-purple-500 bg-purple-50/50 p-3 text-[13px]"
                          >
                            <p className="font-bold text-purple-900">{item.label}:</p>
                            <MathText text={item.ex.problem} />
                            {item.ex.solution && (
                              <p className="mt-1 text-slate-700">
                                <strong>Lời giải: </strong>
                                <MathText text={item.ex.solution} />
                              </p>
                            )}
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              )}

              {includeQuestions && lesson.questions.length > 0 && (
                <div className="space-y-3">
                  <h3
                    className="border-b pb-1 text-[17px] font-bold uppercase"
                    style={{ color: primary }}
                  >
                    {includeSolutions
                      ? "Bài tập luyện tập (kèm đáp án & lời giải)"
                      : "Phiếu bài tập luyện tập"}
                  </h3>
                  {lesson.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-1.5 border-b border-slate-100 pb-3">
                      <p>
                        <strong style={{ color: primary }}>Câu {idx + 1}: </strong>
                        <MathText text={q.content} />
                      </p>
                      {q.answers.length > 0 && (
                        <div className="grid grid-cols-2 gap-1.5 pl-4 text-[13px]">
                          {q.answers.map((a) => (
                            <div key={a.label}>
                              <strong>{a.label}.</strong> <MathText text={a.content} />
                            </div>
                          ))}
                        </div>
                      )}
                      {includeSolutions && (
                        <div className="rounded-lg bg-emerald-50/70 p-2.5 text-[13px]">
                          <strong className="text-emerald-800">
                            Đáp án: <MathText text={q.correctAnswer} />.{" "}
                          </strong>
                          <MathText text={q.stepByStepSolution} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Footer in ấn */}
        <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-[11px] text-slate-500">
          AI Math Tutor 11 • Tài liệu giảng dạy nội bộ ({tutorName}) • SGK Kết nối tri thức với cuộc sống
        </footer>
      </article>
    </div>
  );
}
