"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Save,
  Trash2,
  Target,
  Lightbulb,
  AlertTriangle,
  Sigma,
  BookMarked,
  Layers,
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ExternalLink,
  Search,
  FilePlus2,
} from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import { DIFFICULTY_META, QUESTION_TYPE_META } from "@/lib/question-constants";
import { cn, LESSON_KIND_LABELS, LESSON_STATUS_LABELS } from "@/lib/utils";

interface FormulaItem {
  name: string;
  latex: string;
  note?: string;
}

interface MistakeItem {
  mistake: string;
  correction: string;
}

interface ExamplePair {
  problem: string;
  solution: string;
}

export interface LessonDetailData {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  summary: string;
  isOfficial: boolean;
  lessonKind: string;
  status: string;
  estimatedPeriods: number;
  objectives: string[];
  keyKnowledge: string[];
  importantFormulas: FormulaItem[];
  commonMistakes: MistakeItem[];
  prerequisites: string[];
  tutorNotes: string;
  chapter: {
    romanNumber: string;
    title: string;
    domain: string;
    semester: { name: string; volumeName: string };
  };
  knowledgeContents: Array<{
    id: string;
    sectionType: string;
    title: string;
    content: string;
    tutorNote: string;
  }>;
  mathTypes: Array<{
    id: string;
    code: string;
    name: string;
    recognitionSigns: string;
    method: string;
    formulas: string[];
    solvingSteps: string[];
    basicExample: ExamplePair;
    appliedExample: ExamplePair;
    advancedExample: ExamplePair;
    tips: string;
    commonMistakes: string;
    difficultyScope: string;
  }>;
  questions: Array<{
    id: string;
    code: string;
    mathTypeId: string | null;
    content: string;
    difficulty: string;
    questionType: string;
    correctAnswer: string;
    stepByStepSolution: string;
    solvingMethod: string;
    source: string;
    answers: Array<{ label: string; content: string; isCorrect: boolean }>;
  }>;
  references: Array<{
    id: string;
    title: string;
    sourceName: string;
    url: string;
    materialType: string;
    description: string;
  }>;
}

export function LessonDetailClient({ lesson: initial }: { lesson: LessonDetailData }) {
  const router = useRouter();
  const [lesson, setLesson] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  // Editable states
  const [title, setTitle] = useState(lesson.title);
  const [summary, setSummary] = useState(lesson.summary);
  const [status, setStatus] = useState(lesson.status);
  const [estimatedPeriods, setEstimatedPeriods] = useState(lesson.estimatedPeriods);
  const [objectivesText, setObjectivesText] = useState(lesson.objectives.join("\n"));
  const [keyKnowledgeText, setKeyKnowledgeText] = useState(lesson.keyKnowledge.join("\n"));
  const [tutorNotes, setTutorNotes] = useState(lesson.tutorNotes);

  // MathTypes & Questions interactive filters
  const [mtSearch, setMtSearch] = useState("");
  const [expandedMt, setExpandedMt] = useState<Record<string, boolean>>(() =>
    lesson.mathTypes[0] ? { [lesson.mathTypes[0].id]: true } : {}
  );
  const [qMtFilter, setQMtFilter] = useState("");
  const [qDiffFilter, setQDiffFilter] = useState("");
  const [qTypeFilter, setQTypeFilter] = useState("");
  const [expandedQSol, setExpandedQSol] = useState<Record<string, boolean>>({});
  const [selectedQIds, setSelectedQIds] = useState<string[]>([]);
  const [creatingWorksheet, setCreatingWorksheet] = useState(false);

  const statusInfo = LESSON_STATUS_LABELS[lesson.status] ?? LESSON_STATUS_LABELS.DRAFT;
  const kindInfo = LESSON_KIND_LABELS[lesson.lessonKind] ?? LESSON_KIND_LABELS.OFFICIAL;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const filteredMathTypes = useMemo(() => {
    const q = mtSearch.trim().toLowerCase();
    if (!q) return lesson.mathTypes;
    return lesson.mathTypes.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.recognitionSigns.toLowerCase().includes(q) ||
        m.method.toLowerCase().includes(q)
    );
  }, [lesson.mathTypes, mtSearch]);

  const filteredQuestions = useMemo(() => {
    return lesson.questions.filter((q) => {
      if (qMtFilter && q.mathTypeId !== qMtFilter) return false;
      if (qDiffFilter && q.difficulty !== qDiffFilter) return false;
      if (qTypeFilter && q.questionType !== qTypeFilter) return false;
      return true;
    });
  }, [lesson.questions, qMtFilter, qDiffFilter, qTypeFilter]);

  const toggleSelectQ = (id: string) => {
    setSelectedQIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateWorksheetFromSelected = async () => {
    if (selectedQIds.length === 0) return;
    setCreatingWorksheet(true);
    try {
      const res = await fetch("/api/exercise-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Phiếu bài tập ${lesson.lessonNumber}. ${lesson.title} (${selectedQIds.length} câu)`,
          mode: "BY_LESSON",
          estimatedMinutes: Math.max(15, selectedQIds.length * 4),
          totalPoints: 10,
          questionIds: selectedQIds,
        }),
      });
      if (res.ok) {
        notify(`Đã tạo Phiếu bài tập từ ${selectedQIds.length} câu hỏi! Đang mở trang Luyện tập...`);
        setSelectedQIds([]);
        setTimeout(() => router.push("/luyen-tap"), 700);
      }
    } finally {
      setCreatingWorksheet(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const nextObjectives = objectivesText.split("\n").map((s) => s.trim()).filter(Boolean);
      const nextKeyKnowledge = keyKnowledgeText.split("\n").map((s) => s.trim()).filter(Boolean);

      const res = await fetch(`/api/curriculum/lessons/${lesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          status,
          estimatedPeriods: Number(estimatedPeriods) || 2,
          objectives: nextObjectives,
          keyKnowledge: nextKeyKnowledge,
          tutorNotes,
        }),
      });
      if (res.ok) {
        setLesson((prev) => ({
          ...prev,
          title,
          summary,
          status,
          estimatedPeriods: Number(estimatedPeriods) || 2,
          objectives: nextObjectives,
          keyKnowledge: nextKeyKnowledge,
          tutorNotes,
        }));
        setEditing(false);
        notify("Đã lưu cập nhật nội dung bài học vào cơ sở dữ liệu.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bạn chắc chắn muốn xóa chuyên đề bổ trợ này?")) return;
    const res = await fetch(`/api/curriculum/lessons/${lesson.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/chuong-trinh");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/chuong-trinh"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#123b6d]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Chương trình Toán 11</span>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#eef3f9] px-2.5 py-1 font-mono text-[12px] font-bold text-[#123b6d]">
              {lesson.code}
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[12px] font-semibold text-indigo-700">
              {lesson.chapter.domain}
            </span>
            <span className={cn("rounded-full border px-2.5 py-0.5 text-[12px] font-semibold", kindInfo.badgeClass)}>
              {kindInfo.label}
            </span>
            <span className={cn("rounded-full border px-2.5 py-0.5 text-[12px] font-semibold", statusInfo.badgeClass)}>
              {statusInfo.label}
            </span>
            <span className="text-[12px] text-slate-500">
              {lesson.chapter.semester.name} ({lesson.chapter.semester.volumeName}) · Chương{" "}
              {lesson.chapter.romanNumber} · {lesson.estimatedPeriods} tiết
            </span>
          </div>

          <h1 className="mt-2 text-[26px] font-bold tracking-tight text-slate-900">
            {lesson.lessonNumber}. {lesson.title}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {!lesson.isOfficial && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 text-[13px] font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Xóa</span>
            </button>
          )}

          {editing ? (
            <>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
            >
              <Pencil className="h-4 w-4" />
              <span>Chỉnh sửa bài học</span>
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Inline Edit Form */}
      {editing && (
        <section className="tutor-card space-y-4 border-sky-200 p-6">
          <h2 className="text-[16px] font-bold text-[#123b6d]">
            Chỉnh sửa tổng quan & ghi chú gia sư
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">Tên bài học</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">Trạng thái</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
                >
                  <option value="NOT_STARTED">Chưa soạn</option>
                  <option value="DRAFT">Đang soạn</option>
                  <option value="READY">Đã hoàn thiện</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">Số tiết</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={estimatedPeriods}
                  onChange={(e) => setEstimatedPeriods(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">Tóm tắt bài học</label>
            <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">Mục tiêu cần đạt (mỗi dòng 1 ý)</label>
              <textarea rows={4} value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]" />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">Kiến thức trọng tâm (mỗi dòng 1 ý)</label>
              <textarea rows={4} value={keyKnowledgeText} onChange={(e) => setKeyKnowledgeText(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">Ghi chú riêng gia sư</label>
            <textarea rows={2} value={tutorNotes} onChange={(e) => setTutorNotes(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]" />
          </div>
        </section>
      )}

      {/* 1. Tổng quan bài học */}
      {lesson.summary && (
        <section className="tutor-card p-5">
          <p className="text-[14px] leading-relaxed text-slate-700">
            <MathText text={lesson.summary} />
          </p>
        </section>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="tutor-card p-6">
          <div className="mb-3 flex items-center gap-2 text-[#123b6d]">
            <Target className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[16px] font-bold">Mục tiêu cần đạt</h2>
          </div>
          <ul className="space-y-2 text-[14px] text-slate-700">
            {lesson.objectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38a3e8]" />
                <MathText text={obj} />
              </li>
            ))}
          </ul>
        </section>

        <section className="tutor-card p-6">
          <div className="mb-3 flex items-center gap-2 text-[#123b6d]">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h2 className="text-[16px] font-bold">Kiến thức trọng tâm</h2>
          </div>
          <ul className="space-y-2 text-[14px] text-slate-700">
            {lesson.keyKnowledge.map((k, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#123b6d]" />
                <MathText text={k} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 2. Lý thuyết & Công thức quan trọng */}
      {lesson.importantFormulas.length > 0 && (
        <section className="tutor-card p-6">
          <div className="mb-4 flex items-center gap-2 text-[#123b6d]">
            <Sigma className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[16px] font-bold">Công thức quan trọng</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {lesson.importantFormulas.map((f, idx) => (
              <div
                key={idx}
                className={cn(
                  "min-w-0 rounded-xl border border-slate-200/80 bg-[#f7f9fc] p-4",
                  f.latex.length > 52 && "md:col-span-2"
                )}
              >
                <p className="text-[12px] font-bold tracking-wide text-[#123b6d] uppercase">
                  {f.name}
                </p>
                <div className="mt-2 overflow-x-auto pb-1 text-[15px] text-slate-900">
                  <MathFormula latex={f.latex} displayMode />
                </div>
                {f.note && (
                  <p className="mt-1 text-[12px] text-slate-500">
                    <MathText text={f.note} />
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3, 4, 5, 6. HỆ THỐNG DẠNG TOÁN ĐẦY ĐỦ (PHƯƠNG PHÁP, TIPS, LỖI SAI, VÍ DỤ) */}
      <section className="tutor-card space-y-4 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-[#123b6d]">
            <Layers className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[18px] font-bold">
              Hệ thống dạng toán của bài học ({lesson.mathTypes.length} dạng)
            </h2>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={mtSearch}
              onChange={(e) => setMtSearch(e.target.value)}
              placeholder="Tìm tên dạng toán, dấu hiệu..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] pr-3 pl-9 text-[13px] outline-none focus:border-[#38a3e8] focus:bg-white"
            />
          </div>
        </div>

        {filteredMathTypes.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">Không tìm thấy dạng toán phù hợp.</p>
        ) : (
          <div className="space-y-3">
            {filteredMathTypes.map((mt, idx) => {
              const isOpen = expandedMt[mt.id] ?? false;
              const qCountForMt = lesson.questions.filter((q) => q.mathTypeId === mt.id).length;

              return (
                <div key={mt.id} className="overflow-hidden rounded-2xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setExpandedMt((p) => ({ ...p, [mt.id]: !isOpen }))}
                    className="flex w-full items-center justify-between gap-3 bg-[#eef3f9]/80 px-5 py-3.5 text-left transition hover:bg-[#e5eef8]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#123b6d] text-[12.5px] font-bold text-white">
                        D{idx + 1}
                      </span>
                      <div>
                        <p className="text-[15px] font-bold text-slate-900">
                          <MathText text={mt.name} />
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
                          <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#0284c7]">
                            {mt.difficultyScope}
                          </span>
                          <span>•</span>
                          <span>{qCountForMt} bài tập liên kết</span>
                        </div>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-slate-500" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="space-y-4 bg-white p-5 text-[14px]">
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-xl bg-[#f7f9fc] p-4">
                          <p className="text-[11.5px] font-bold text-[#123b6d] uppercase">
                            Dấu hiệu nhận biết
                          </p>
                          <p className="mt-1 text-slate-700">
                            <MathText text={mt.recognitionSigns} />
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#f7f9fc] p-4">
                          <p className="text-[11.5px] font-bold text-[#123b6d] uppercase">
                            Phương pháp giải tổng quát
                          </p>
                          <p className="mt-1 text-slate-700">
                            <MathText text={mt.method} />
                          </p>
                        </div>
                      </div>

                      {mt.formulas.length > 0 && (
                        <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4">
                          <p className="mb-1.5 text-[11.5px] font-bold text-[#0284c7] uppercase">
                            Kiến thức & Công thức cần nhớ
                          </p>
                          <div className="space-y-1.5 overflow-x-auto">
                            {mt.formulas.map((f, i) => (
                              <MathFormula key={i} latex={f} displayMode />
                            ))}
                          </div>
                        </div>
                      )}

                      {mt.solvingSteps.length > 0 && (
                        <div>
                          <p className="mb-1.5 text-[11.5px] font-bold text-slate-600 uppercase">
                            Các bước giải chi tiết
                          </p>
                          <ol className="space-y-1.5 text-slate-700">
                            {mt.solvingSteps.map((st, i) => (
                              <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">
                                <MathText text={st} />
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Tips & Lỗi sai thường gặp */}
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {mt.tips && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-[13.5px]">
                            <p className="mb-1 flex items-center gap-1.5 text-[12px] font-bold text-amber-900 uppercase">
                              <Sparkles className="h-4 w-4 text-amber-600" />
                              Tips giải nhanh & kinh nghiệm
                            </p>
                            <p className="text-amber-950">
                              <MathText text={mt.tips} />
                            </p>
                          </div>
                        )}
                        {mt.commonMistakes && (
                          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 text-[13.5px]">
                            <p className="mb-1 flex items-center gap-1.5 text-[12px] font-bold text-rose-800 uppercase">
                              <AlertTriangle className="h-4 w-4 text-rose-600" />
                              Lỗi sai thường gặp
                            </p>
                            <p className="text-rose-950">
                              <MathText text={mt.commonMistakes} />
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Ví dụ minh họa */}
                      {[
                        { label: "Ví dụ cơ bản", ex: mt.basicExample },
                        { label: "Ví dụ vận dụng", ex: mt.appliedExample },
                        { label: "Ví dụ nâng cao", ex: mt.advancedExample },
                      ]
                        .filter((x) => x.ex.problem)
                        .map((item, i) => (
                          <div
                            key={i}
                            className="rounded-xl border-l-4 border-purple-500 bg-purple-50/50 p-4 text-[13.5px]"
                          >
                            <p className="font-bold text-purple-900">{item.label}:</p>
                            <div className="mt-1 text-slate-800">
                              <MathText text={item.ex.problem} />
                            </div>
                            {item.ex.solution && (
                              <div className="mt-2 rounded-lg bg-white/90 p-3 text-slate-700">
                                <strong className="text-emerald-700">Lời giải: </strong>
                                <MathText text={item.ex.solution} />
                              </div>
                            )}
                          </div>
                        ))}

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setQMtFilter(mt.id);
                            document
                              .getElementById("lesson-question-bank")
                              ?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="text-[12.5px] font-bold text-[#0284c7] hover:underline"
                        >
                          Xem riêng bài tập của dạng này ({qCountForMt} câu) ↓
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 7. NGÂN HÀNG BÀI TẬP CỦA BÀI HỌC (CHỌN NHIỀU CÂU TẠO PHIẾU) */}
      <section id="lesson-question-bank" className="tutor-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#123b6d]">
            <HelpCircle className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[18px] font-bold">
              Ngân hàng bài tập của bài ({filteredQuestions.length} / {lesson.questions.length} câu)
            </h2>
          </div>

          {selectedQIds.length > 0 && (
            <button
              type="button"
              disabled={creatingWorksheet}
              onClick={handleCreateWorksheetFromSelected}
              className="inline-flex items-center gap-2 rounded-xl bg-[#123b6d] px-4 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58] disabled:opacity-60"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>
                {creatingWorksheet
                  ? "Đang tạo phiếu..."
                  : `Tạo Phiếu bài tập (${selectedQIds.length} câu)`}
              </span>
            </button>
          )}
        </div>

        {/* Bộ lọc bài tập theo Dạng toán, Độ khó, Loại câu */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={qMtFilter}
            onChange={(e) => setQMtFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px]"
          >
            <option value="">Tất cả dạng toán</option>
            {lesson.mathTypes.map((mt, idx) => (
              <option key={mt.id} value={mt.id}>
                D{idx + 1}: {mt.name}
              </option>
            ))}
          </select>
          <select
            value={qDiffFilter}
            onChange={(e) => setQDiffFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px]"
          >
            <option value="">Mọi độ khó</option>
            {Object.entries(DIFFICULTY_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <select
            value={qTypeFilter}
            onChange={(e) => setQTypeFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px]"
          >
            <option value="">Mọi loại câu hỏi</option>
            {Object.entries(QUESTION_TYPE_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {filteredQuestions.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            Chưa có bài tập khớp bộ lọc. Bạn có thể thêm nhanh trong{" "}
            <Link href="/ngan-hang-bai-tap" className="font-semibold text-[#0284c7] underline">
              Ngân hàng bài tập
            </Link>
            .
          </p>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const diff = DIFFICULTY_META[q.difficulty] ?? DIFFICULTY_META.THONG_HIEU;
              const qType = QUESTION_TYPE_META[q.questionType] ?? QUESTION_TYPE_META.TRAC_NGHIEM;
              const checked = selectedQIds.includes(q.id);
              const solOpen = expandedQSol[q.id] ?? false;

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4 text-[14px] transition",
                    checked ? "border-[#123b6d] bg-[#eef3f9]/50" : "border-slate-200 bg-white"
                  )}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelectQ(q.id)}
                      />
                      <span className="font-mono text-[11.5px] font-bold text-[#123b6d]">
                        {q.code}
                      </span>
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10.5px] font-semibold", diff.badgeClass)}>
                        {diff.label}
                      </span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-semibold", qType.badgeClass)}>
                        {qType.label}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setExpandedQSol((p) => ({ ...p, [q.id]: !solOpen }))}
                      className="text-[12px] font-semibold text-[#0284c7] hover:underline"
                    >
                      {solOpen ? "Ẩn lời giải" : "Xem đáp án & lời giải"}
                    </button>
                  </div>

                  <div className="text-slate-800">
                    <MathText text={q.content} />
                  </div>

                  {q.answers.length > 0 && (
                    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {q.answers.map((a) => (
                        <div key={a.label} className="rounded-lg bg-[#f7f9fc] px-3 py-1.5 text-[13px]">
                          <strong>{a.label}. </strong>
                          <MathText text={a.content} />
                        </div>
                      ))}
                    </div>
                  )}

                  {solOpen && (
                    <div className="mt-3 rounded-xl bg-emerald-50/70 p-3.5 text-[13px]">
                      <p className="font-bold text-emerald-800">
                        Đáp án: <MathText text={q.correctAnswer} />
                      </p>
                      <div className="mt-1 text-slate-700">
                        <MathText text={q.stepByStepSolution} />
                      </div>
                      <p className="mt-1.5 text-[11.5px] text-slate-500">Nguồn: {q.source}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 8. TÀI LIỆU THAM KHẢO & GHI CHÚ GIA SƯ */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="tutor-card p-6">
          <div className="mb-3 flex items-center gap-2 text-[#123b6d]">
            <ExternalLink className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[16px] font-bold">
              Tài liệu tham khảo uy tín ({lesson.references.length})
            </h2>
          </div>
          {lesson.references.length === 0 ? (
            <p className="text-sm text-slate-400">Chưa gắn nguồn tài liệu tham khảo.</p>
          ) : (
            <div className="space-y-2.5">
              {lesson.references.map((ref) => (
                <a
                  key={ref.id}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl border border-slate-100 bg-[#f7f9fc] p-3.5 transition hover:border-[#38a3e8] hover:bg-sky-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#0284c7] uppercase">
                      {ref.sourceName}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <p className="mt-0.5 text-[13.5px] font-bold text-slate-900">{ref.title}</p>
                  <p className="mt-0.5 text-[12px] text-slate-500">{ref.description}</p>
                </a>
              ))}
            </div>
          )}
        </section>

        <section className="tutor-card p-6">
          <div className="mb-3 flex items-center gap-2 text-[#123b6d]">
            <BookMarked className="h-5 w-5 text-purple-600" />
            <h2 className="text-[16px] font-bold">Ghi chú giảng dạy của gia sư</h2>
          </div>
          <p className="rounded-xl bg-[#f3e8ff]/50 p-4 text-[14px] leading-relaxed text-slate-700">
            {lesson.tutorNotes ? (
              <MathText text={lesson.tutorNotes} />
            ) : (
              "Chưa có ghi chú riêng. Bấm 'Chỉnh sửa bài học' để bổ sung."
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
