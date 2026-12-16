"use client";

import React, { useEffect, useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { DIFFICULTY_META, QUESTION_TYPE_META } from "@/lib/question-constants";
import { safeJsonParse } from "@/lib/utils";
import type { QuestionBankItem, LessonOptionItem } from "./QuestionBankClient";

interface AnswerRow {
  label: string;
  content: string;
  isCorrect: boolean;
  explanation: string;
}

interface QuestionFormModalProps {
  open: boolean;
  onClose: () => void;
  editingQuestion: QuestionBankItem | null;
  lessons: LessonOptionItem[];
  onSaved: (saved: QuestionBankItem, isEdit: boolean) => void;
}

const DEFAULT_MCQ: AnswerRow[] = [
  { label: "A", content: "", isCorrect: true, explanation: "" },
  { label: "B", content: "", isCorrect: false, explanation: "" },
  { label: "C", content: "", isCorrect: false, explanation: "" },
  { label: "D", content: "", isCorrect: false, explanation: "" },
];

export function QuestionFormModal({
  open,
  onClose,
  editingQuestion,
  lessons,
  onSaved,
}: QuestionFormModalProps) {
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? "");
  const [mathTypeId, setMathTypeId] = useState("");
  const [difficulty, setDifficulty] = useState("THONG_HIEU");
  const [questionType, setQuestionType] = useState("TRAC_NGHIEM");
  const [content, setContent] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("A");
  const [stepByStepSolution, setStepByStepSolution] = useState("");
  const [solvingMethod, setSolvingMethod] = useState("");
  const [appliedFormulas, setAppliedFormulas] = useState("");
  const [distractorAnalysis, setDistractorAnalysis] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(3);
  const [source, setSource] = useState("Tự soạn");
  const [tutorNote, setTutorNote] = useState("");
  const [isImportant, setIsImportant] = useState(false);
  const [answers, setAnswers] = useState<AnswerRow[]>(DEFAULT_MCQ);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editingQuestion) {
      setLessonId(editingQuestion.lessonId);
      setMathTypeId(editingQuestion.mathTypeId ?? "");
      setDifficulty(editingQuestion.difficulty);
      setQuestionType(editingQuestion.questionType);
      setContent(editingQuestion.content);
      setCorrectAnswer(editingQuestion.correctAnswer);
      setStepByStepSolution(editingQuestion.stepByStepSolution);
      setSolvingMethod(editingQuestion.solvingMethod);
      setAppliedFormulas(
        safeJsonParse<string[]>(editingQuestion.appliedFormulas, []).join("\n")
      );
      setDistractorAnalysis(editingQuestion.distractorAnalysis);
      setEstimatedMinutes(editingQuestion.estimatedMinutes);
      setSource(editingQuestion.source);
      setTutorNote(editingQuestion.tutorNote);
      setIsImportant(editingQuestion.isImportant);
      setAnswers(
        editingQuestion.answers.length > 0
          ? editingQuestion.answers.map((a) => ({
              label: a.label,
              content: a.content,
              isCorrect: a.isCorrect,
              explanation: a.explanation,
            }))
          : []
      );
    } else {
      setLessonId(lessons[0]?.id ?? "");
      setMathTypeId("");
      setDifficulty("THONG_HIEU");
      setQuestionType("TRAC_NGHIEM");
      setContent("");
      setCorrectAnswer("A");
      setStepByStepSolution("");
      setSolvingMethod("");
      setAppliedFormulas("");
      setDistractorAnalysis("");
      setEstimatedMinutes(3);
      setSource("Tự soạn");
      setTutorNote("");
      setIsImportant(false);
      setAnswers(DEFAULT_MCQ);
    }
  }, [open, editingQuestion, lessons]);

  if (!open) return null;

  const currentLesson = lessons.find((l) => l.id === lessonId);
  const hasChoices = questionType === "TRAC_NGHIEM" || questionType === "DUNG_SAI";

  const handleTypeChange = (nextType: string) => {
    setQuestionType(nextType);
    if (nextType === "TRAC_NGHIEM" && answers.length === 0) {
      setAnswers(DEFAULT_MCQ);
      setCorrectAnswer("A");
    } else if (nextType === "DUNG_SAI") {
      setAnswers([
        { label: "a", content: "", isCorrect: true, explanation: "" },
        { label: "b", content: "", isCorrect: false, explanation: "" },
        { label: "c", content: "", isCorrect: true, explanation: "" },
        { label: "d", content: "", isCorrect: false, explanation: "" },
      ]);
    } else if (nextType !== "TRAC_NGHIEM" && nextType !== "DUNG_SAI") {
      setAnswers([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!content.trim() || !stepByStepSolution.trim()) {
      setError("Vui lòng nhập đầy đủ Nội dung đề bài và Lời giải từng bước.");
      return;
    }

    setSaving(true);
    try {
      const url = editingQuestion
        ? `/api/questions/${editingQuestion.id}`
        : "/api/questions";
      const method = editingQuestion ? "PATCH" : "POST";

      const cleanAnswers = hasChoices
        ? answers.filter((a) => a.content.trim())
        : [];

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          mathTypeId: mathTypeId || null,
          difficulty,
          questionType,
          content: content.trim(),
          correctAnswer: correctAnswer.trim(),
          stepByStepSolution: stepByStepSolution.trim(),
          solvingMethod: solvingMethod.trim(),
          appliedFormulas: appliedFormulas
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          distractorAnalysis: distractorAnalysis.trim(),
          estimatedMinutes: Number(estimatedMinutes) || 3,
          source: source.trim() || "Tự soạn",
          tutorNote: tutorNote.trim(),
          isImportant,
          answers: cleanAnswers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu câu hỏi.");
        return;
      }

      onSaved(data, Boolean(editingQuestion));
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-[18px] font-bold text-[#123b6d]">
            {editingQuestion ? `Chỉnh sửa câu hỏi (${editingQuestion.code})` : "Thêm câu hỏi mới vào Ngân hàng"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Phân loại */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Bài học Toán 11 *
              </label>
              <select
                value={lessonId}
                onChange={(e) => {
                  setLessonId(e.target.value);
                  setMathTypeId("");
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.chapterRoman} · {l.lessonNumber}. {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Dạng toán liên kết (tùy chọn)
              </label>
              <select
                value={mathTypeId}
                onChange={(e) => setMathTypeId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              >
                <option value="">— Không gắn dạng toán cụ thể —</option>
                {(currentLesson?.mathTypes ?? []).map((mt) => (
                  <option key={mt.id} value={mt.id}>
                    {mt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Độ khó
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              >
                {Object.entries(DIFFICULTY_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Hình thức câu hỏi
              </label>
              <select
                value={questionType}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              >
                {Object.entries(QUESTION_TYPE_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Thời gian (phút)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              />
            </div>
          </div>

          {/* Nội dung đề bài + Live KaTeX */}
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Nội dung đề bài (hỗ trợ KaTeX `$...$` và `$$...$$`) *
            </label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Ví dụ: Cho $\triangle ABC$ có $b = 8, c = 5$ và $\widehat{A} = 60^\circ$. Tính độ dài cạnh $a$."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[13px] outline-none focus:border-[#38a3e8]"
            />
            {content.trim() && (
              <div className="mt-2 rounded-xl border border-sky-100 bg-[#f7f9fc] p-3 text-[14px]">
                <span className="mr-2 text-[11px] font-bold text-[#0284c7] uppercase">
                  Xem trước:
                </span>
                <MathText text={content} />
              </div>
            )}
          </div>

          {/* Các phương án lựa chọn (nếu là Trắc nghiệm / Đúng Sai) */}
          {hasChoices && (
            <div className="space-y-2.5 rounded-xl bg-[#f7f9fc] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-bold text-[#123b6d] uppercase">
                  Các phương án / mệnh đề ({questionType === "DUNG_SAI" ? "Đánh dấu ý Đúng" : "Chọn đáp án đúng"})
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => [
                      ...prev,
                      {
                        label: String.fromCharCode(65 + prev.length),
                        content: "",
                        isCorrect: false,
                        explanation: "",
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0284c7] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm phương án</span>
                </button>
              </div>

              {answers.map((ans, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ans.label}
                    onChange={(e) =>
                      setAnswers((prev) =>
                        prev.map((a, i) => (i === idx ? { ...a, label: e.target.value } : a))
                      )
                    }
                    className="w-11 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center text-[13px] font-bold"
                  />
                  <input
                    type="text"
                    value={ans.content}
                    onChange={(e) =>
                      setAnswers((prev) =>
                        prev.map((a, i) => (i === idx ? { ...a, content: e.target.value } : a))
                      )
                    }
                    placeholder={`Nội dung phương án ${ans.label} (hỗ trợ KaTeX)`}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-medium text-emerald-700">
                    <input
                      type="checkbox"
                      checked={ans.isCorrect}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setAnswers((prev) =>
                          prev.map((a, i) =>
                            questionType === "TRAC_NGHIEM"
                              ? { ...a, isCorrect: i === idx ? checked : false }
                              : i === idx
                              ? { ...a, isCorrect: checked }
                              : a
                          )
                        );
                        if (questionType === "TRAC_NGHIEM" && checked) {
                          setCorrectAnswer(ans.label);
                        }
                      }}
                    />
                    <span>Đúng</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Đáp án & Lời giải từng bước */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Đáp án chính xác *
              </label>
              <input
                type="text"
                required
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                placeholder="VD: B hoặc $x = 2$"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Phương pháp giải
              </label>
              <input
                type="text"
                value={solvingMethod}
                onChange={(e) => setSolvingMethod(e.target.value)}
                placeholder="Tóm tắt ngắn hướng tiếp cận để giảng cho học sinh..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Lời giải chi tiết từng bước (bắt buộc để hỗ trợ giảng dạy) *
            </label>
            <textarea
              rows={4}
              required
              value={stepByStepSolution}
              onChange={(e) => setStepByStepSolution(e.target.value)}
              placeholder="Trình bày từng bước rõ ràng, có thể chèn công thức $...$ hoặc $$...$$"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[13px] outline-none focus:border-[#38a3e8]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Công thức áp dụng (LaTeX, mỗi dòng 1 công thức)
              </label>
              <textarea
                rows={2}
                value={appliedFormulas}
                onChange={(e) => setAppliedFormulas(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[12.5px] outline-none focus:border-[#38a3e8]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Phân tích các phương án sai (nhiễu)
              </label>
              <textarea
                rows={2}
                value={distractorAnalysis}
                onChange={(e) => setDistractorAnalysis(e.target.value)}
                placeholder="Giải thích vì sao học sinh dễ chọn nhầm A, C, D..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Nguồn câu hỏi
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="SGK KNTT / Đề thi GK1..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Ghi chú riêng gia sư
              </label>
              <input
                type="text"
                value={tutorNote}
                onChange={(e) => setTutorNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-amber-700">
                <input
                  type="checkbox"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                />
                <span>Đánh dấu câu hỏi quan trọng</span>
              </label>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-[13px] text-rose-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : editingQuestion ? "Lưu cập nhật" : "Thêm vào ngân hàng"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
