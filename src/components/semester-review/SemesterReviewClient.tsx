"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileDown,
  FileSpreadsheet,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Search,
  ListChecks,
  Lightbulb,
  Layers,
  ExternalLink,
  CheckSquare,
  Square,
  Clock,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { DIFFICULTY_META } from "@/lib/question-constants";
import { cn, safeJsonParse } from "@/lib/utils";

export interface SemesterReviewQuestion {
  id: string;
  code: string;
  content: string;
  difficulty: string;
  questionType: string;
  correctAnswer: string;
  stepByStepSolution: string;
  solvingMethod: string;
  source: string;
  isImportant: boolean;
  mathType: { name: string } | null;
  answers: Array<{ id: string; label: string; content: string; isCorrect: boolean }>;
}

export interface SemesterReviewLesson {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  summary: string;
  importantFormulas: string;
  keyKnowledge: string;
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
    tips: string;
    difficultyScope: string;
  }>;
  questions: SemesterReviewQuestion[];
}

export interface SemesterReviewChapter {
  id: string;
  code: string;
  romanNumber: string;
  title: string;
  description: string;
  domain: string;
  lessons: SemesterReviewLesson[];
}

export interface SemesterReviewData {
  id: string;
  code: string;
  name: string;
  volumeName: string;
  subtitle: string;
  chapters: SemesterReviewChapter[];
}

const SECTION_BADGE: Record<string, { label: string; cls: string }> = {
  THEORY: { label: "Lý thuyết trọng tâm", cls: "bg-blue-50 text-[#123b6d]" },
  FORMULA_TABLE: { label: "Bảng công thức", cls: "bg-sky-50 text-[#0284c7]" },
  TIPS: { label: "Mẹo giải nhanh", cls: "bg-amber-50 text-amber-700" },
  DISTINCTION: { label: "Phân biệt dễ nhầm", cls: "bg-purple-50 text-purple-700" },
  EXAMPLE: { label: "Ví dụ minh họa", cls: "bg-emerald-50 text-emerald-700" },
};

type Format7991Key = "ALL" | "TN" | "DS" | "TLN" | "TL";

function get7991Group(questionType: string): Exclude<Format7991Key, "ALL"> {
  if (questionType === "TRAC_NGHIEM") return "TN";
  if (questionType === "DUNG_SAI") return "DS";
  if (questionType === "TRA_LOI_NGAN" || questionType === "DIEN_KET_QUA") return "TLN";
  return "TL";
}

const FORMAT_7991_META: Record<Format7991Key, { label: string; short: string }> = {
  ALL: { label: "Tất cả 4 phần", short: "Tất cả" },
  TN: { label: "Phần I — Trắc nghiệm 4 lựa chọn", short: "Trắc nghiệm" },
  DS: { label: "Phần II — Trắc nghiệm Đúng/Sai", short: "Đúng / Sai" },
  TLN: { label: "Phần III — Trả lời ngắn", short: "Trả lời ngắn" },
  TL: { label: "Phần IV — Tự luận", short: "Tự luận" },
};

export function SemesterReviewClient({
  semesters,
}: {
  semesters: SemesterReviewData[];
}) {
  // Mặc định ưu tiên Học kỳ I
  const defaultSem =
    semesters.find((s) => s.code.includes("HK1")) ?? semesters[0];
  const [selectedSemesterId, setSelectedSemesterId] = useState(
    defaultSem?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<"summary" | "exercises" | "exam7991">(
    "summary"
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string>("ALL");
  const [expandedLessons, setExpandedLessons] = useState<Record<string, boolean>>({});

  // Exercise filter states
  const [formatFilter, setFormatFilter] = useState<Format7991Key>("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSolutions, setShowSolutions] = useState(true);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [visibleLimit, setVisibleLimit] = useState(20);

  // Action states
  const [exportingDocx, setExportingDocx] = useState(false);
  const [creatingWorksheet, setCreatingWorksheet] = useState(false);
  const [generatingExam, setGeneratingExam] = useState(false);
  const [createdExam, setCreatedExam] = useState<{
    id: string;
    code: string;
    title: string;
    durationMinutes: number;
    totalPoints: number;
    summary: { tn: number; ds: number; tln: number; tl: number; total: number };
  } | null>(null);
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const currentSemester = useMemo(
    () => semesters.find((s) => s.id === selectedSemesterId) ?? semesters[0],
    [semesters, selectedSemesterId]
  );

  // Flatten all approved questions of current semester with chapter & lesson info
  const allSemesterQuestions = useMemo(() => {
    if (!currentSemester) return [];
    const list: Array<
      SemesterReviewQuestion & {
        chapterId: string;
        chapterRoman: string;
        chapterTitle: string;
        lessonId: string;
        lessonNumber: string;
        lessonTitle: string;
      }
    > = [];
    for (const ch of currentSemester.chapters) {
      for (const ls of ch.lessons) {
        for (const q of ls.questions) {
          list.push({
            ...q,
            chapterId: ch.id,
            chapterRoman: ch.romanNumber,
            chapterTitle: ch.title,
            lessonId: ls.id,
            lessonNumber: ls.lessonNumber,
            lessonTitle: ls.title,
          });
        }
      }
    }
    return list;
  }, [currentSemester]);

  const semesterStats = useMemo(() => {
    if (!currentSemester) {
      return { chapters: 0, lessons: 0, theory: 0, mathTypes: 0, tn: 0, ds: 0, tln: 0, tl: 0, totalQ: 0 };
    }
    let lessons = 0;
    let theory = 0;
    let mathTypes = 0;
    for (const ch of currentSemester.chapters) {
      lessons += ch.lessons.length;
      for (const ls of ch.lessons) {
        theory += ls.knowledgeContents.length;
        mathTypes += ls.mathTypes.length;
      }
    }
    const tn = allSemesterQuestions.filter((q) => get7991Group(q.questionType) === "TN").length;
    const ds = allSemesterQuestions.filter((q) => get7991Group(q.questionType) === "DS").length;
    const tln = allSemesterQuestions.filter((q) => get7991Group(q.questionType) === "TLN").length;
    const tl = allSemesterQuestions.filter((q) => get7991Group(q.questionType) === "TL").length;
    return {
      chapters: currentSemester.chapters.length,
      lessons,
      theory,
      mathTypes,
      tn,
      ds,
      tln,
      tl,
      totalQ: allSemesterQuestions.length,
    };
  }, [currentSemester, allSemesterQuestions]);

  const visibleChapters = useMemo(() => {
    if (!currentSemester) return [];
    if (selectedChapterId === "ALL") return currentSemester.chapters;
    return currentSemester.chapters.filter((c) => c.id === selectedChapterId);
  }, [currentSemester, selectedChapterId]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return allSemesterQuestions.filter((q) => {
      if (selectedChapterId !== "ALL" && q.chapterId !== selectedChapterId) return false;
      if (formatFilter !== "ALL" && get7991Group(q.questionType) !== formatFilter) return false;
      if (difficultyFilter !== "ALL" && q.difficulty !== difficultyFilter) return false;
      if (
        qLower &&
        !q.content.toLowerCase().includes(qLower) &&
        !q.code.toLowerCase().includes(qLower) &&
        !q.lessonTitle.toLowerCase().includes(qLower) &&
        !(q.mathType?.name.toLowerCase().includes(qLower) ?? false)
      ) {
        return false;
      }
      return true;
    });
  }, [allSemesterQuestions, selectedChapterId, formatFilter, difficultyFilter, searchQuery]);

  const handleSemesterChange = (id: string) => {
    setSelectedSemesterId(id);
    setSelectedChapterId("ALL");
    setSelectedQuestionIds([]);
    setCreatedExam(null);
    setVisibleLimit(20);
  };

  const toggleLessonExpand = (lessonId: string) => {
    setExpandedLessons((prev) => ({ ...prev, [lessonId]: !prev[lessonId] }));
  };

  const toggleSelectQuestion = (id: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExportSemesterDocx = async () => {
    if (!currentSemester) return;
    setExportingDocx(true);
    try {
      const res = await fetch("/api/export/semester-review-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          semesterId: currentSemester.id,
          includeExercises: true,
        }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `de-cuong-on-tap-${currentSemester.code.toLowerCase()}-toan11.docx`;
      a.click();
      URL.revokeObjectURL(url);
      notify(`Đã xuất Đề cương ôn tập ${currentSemester.name} (.docx)!`);
    } catch {
      notify("Có lỗi khi xuất file Word Đề cương ôn tập.");
    } finally {
      setExportingDocx(false);
    }
  };

  const handleCreateWorksheetFromSelection = async () => {
    if (selectedQuestionIds.length === 0 || !currentSemester) return;
    setCreatingWorksheet(true);
    try {
      const res = await fetch("/api/exercise-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Phiếu ôn tập ${currentSemester.name} (${selectedQuestionIds.length} câu chọn lọc)`,
          mode: "MIXED",
          description: `Bộ bài tập ôn tập ${currentSemester.name} Toán 11 KNTT được chọn trực tiếp từ trang Ôn tập Học kỳ.`,
          questionIds: selectedQuestionIds,
          estimatedMinutes: Math.max(20, selectedQuestionIds.length * 3),
          totalPoints: 10,
        }),
      });
      if (!res.ok) throw new Error("Create worksheet failed");
      setSelectedQuestionIds([]);
      notify("Đã lưu Phiếu ôn tập Học kỳ vào mục Luyện tập tổng hợp!");
    } catch {
      notify("Không thể tạo phiếu bài tập, vui lòng thử lại.");
    } finally {
      setCreatingWorksheet(false);
    }
  };

  const handleGenerateExam7991 = async () => {
    if (!currentSemester) return;
    setGeneratingExam(true);
    try {
      const res = await fetch("/api/exams/semester-preset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          semesterId: currentSemester.id,
          variantCode: String(101 + Math.floor(Math.random() * 90)),
          tnCount: 12,
          dsCount: 2,
          tlnCount: 4,
          tlCount: 3,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Không thể tạo đề ôn tập.");
        return;
      }
      setCreatedExam({
        id: data.exam.id,
        code: data.exam.code,
        title: data.exam.title,
        durationMinutes: data.exam.durationMinutes,
        totalPoints: data.exam.totalPoints,
        summary: data.summary,
      });
      notify(`Đã tạo thành công ${data.exam.title} (${data.summary.total} câu)!`);
    } catch {
      notify("Có lỗi kết nối khi tạo đề ôn tập.");
    } finally {
      setGeneratingExam(false);
    }
  };

  const handleExportCreatedExamDocx = async (mode: "student" | "tutor") => {
    if (!createdExam) return;
    try {
      const res = await fetch("/api/export/assessment-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "exam",
          id: createdExam.id,
          includeAnswers: mode === "tutor",
          includeSolutions: mode === "tutor",
        }),
      });
      if (!res.ok) throw new Error("Export exam failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${createdExam.code.toLowerCase()}-${mode === "student" ? "de-hoc-sinh" : "dap-an-gia-su"}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      notify(
        mode === "student"
          ? "Đã xuất Đề ôn tập cho học sinh (.docx)!"
          : "Đã xuất Đáp án & Lời giải chi tiết cho gia sư (.docx)!"
      );
    } catch {
      notify("Không thể xuất file Word đề ôn tập.");
    }
  };

  if (!currentSemester) return null;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#123b6d] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#38a3e8]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header & Semester Switcher */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="rounded-full bg-[#e6f4fe] px-2.5 py-0.5 text-xs font-semibold text-[#123b6d]">
                Toán 11 • Kết nối tri thức
              </span>
              {currentSemester.code.includes("HK1") && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Ưu tiên trọng tâm Học kỳ I
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#123b6d]">
              Ôn tập theo Học kỳ — {currentSemester.name} ({currentSemester.volumeName})
            </h1>
            <p className="mt-1 text-sm text-slate-600">{currentSemester.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Semester toggle pills */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {semesters.map((sem) => {
                const active = sem.id === currentSemester.id;
                return (
                  <button
                    key={sem.id}
                    type="button"
                    onClick={() => handleSemesterChange(sem.id)}
                    className={cn(
                      "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all",
                      active
                        ? "bg-[#123b6d] text-white shadow-sm"
                        : "text-slate-600 hover:text-[#123b6d]"
                    )}
                  >
                    {sem.name} ({sem.volumeName})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleExportSemesterDocx}
              disabled={exportingDocx}
              className="inline-flex items-center gap-2 rounded-xl bg-[#38a3e8] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#238fd4] disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" />
              {exportingDocx ? "Đang xuất..." : "Xuất Đề cương (.docx)"}
            </button>
          </div>
        </div>

        {/* KPI Bar */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-100 bg-[#f7f9fc] p-3">
            <div className="text-xs font-medium text-slate-500">Số chương / bài</div>
            <div className="mt-1 text-lg font-bold text-[#123b6d]">
              {semesterStats.chapters} chương • {semesterStats.lessons} bài
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-[#f7f9fc] p-3">
            <div className="text-xs font-medium text-slate-500">Lý thuyết & Dạng toán</div>
            <div className="mt-1 text-lg font-bold text-[#123b6d]">
              {semesterStats.theory} mục • {semesterStats.mathTypes} dạng
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-blue-50/60 p-3">
            <div className="text-xs font-medium text-slate-600">Phần I • Trắc nghiệm</div>
            <div className="mt-1 text-lg font-bold text-[#123b6d]">{semesterStats.tn} câu</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-purple-50/60 p-3">
            <div className="text-xs font-medium text-slate-600">Phần II • Đúng/Sai</div>
            <div className="mt-1 text-lg font-bold text-purple-700">{semesterStats.ds} câu</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-amber-50/60 p-3">
            <div className="text-xs font-medium text-slate-600">Phần III • Trả lời ngắn</div>
            <div className="mt-1 text-lg font-bold text-amber-700">{semesterStats.tln} câu</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-emerald-50/60 p-3">
            <div className="text-xs font-medium text-slate-600">Phần IV • Tự luận</div>
            <div className="mt-1 text-lg font-bold text-emerald-700">{semesterStats.tl} câu</div>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("summary")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
              activeTab === "summary"
                ? "bg-[#123b6d] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            )}
          >
            <BookOpen className="h-4 w-4" />
            1. Kiến thức tóm tắt theo từng chương
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("exercises")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
              activeTab === "exercises"
                ? "bg-[#123b6d] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            )}
          >
            <ListChecks className="h-4 w-4" />
            2. Bài tập ôn tập ({semesterStats.totalQ} câu)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("exam7991")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
              activeTab === "exam7991"
                ? "bg-[#123b6d] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            )}
          >
            <Sparkles className="h-4 w-4" />
            3. Tạo nhanh Đề chuẩn Công văn 7991
          </button>
        </div>
      </div>

      {/* Chapter Filter Pills (dùng chung cho Tab 1 & Tab 2) */}
      {activeTab !== "exam7991" && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedChapterId("ALL")}
            className={cn(
              "rounded-xl border px-3.5 py-1.5 text-sm font-medium transition",
              selectedChapterId === "ALL"
                ? "border-[#123b6d] bg-[#123b6d] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-[#38a3e8]"
            )}
          >
            Tất cả ({currentSemester.chapters.length} chương)
          </button>
          {currentSemester.chapters.map((ch) => {
            const qCount = ch.lessons.reduce((s, l) => s + l.questions.length, 0);
            const active = selectedChapterId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setSelectedChapterId(ch.id);
                  setVisibleLimit(20);
                }}
                className={cn(
                  "rounded-xl border px-3.5 py-1.5 text-sm font-medium transition",
                  active
                    ? "border-[#38a3e8] bg-[#e6f4fe] text-[#123b6d] font-semibold"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#38a3e8]"
                )}
              >
                Chương {ch.romanNumber} ({qCount} câu)
              </button>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 1: TÓM TẮT KIẾN THỨC THEO TỪNG CHƯƠNG ==================== */}
      {activeTab === "summary" && (
        <div className="space-y-6">
          {visibleChapters.map((ch) => {
            const chapterFormulas = ch.lessons.flatMap((ls) =>
              safeJsonParse<Array<{ name: string; latex: string; note?: string }>>(
                ls.importantFormulas,
                []
              ).map((f) => ({ ...f, lessonNumber: ls.lessonNumber }))
            );
            const chapterQCount = ch.lessons.reduce((s, l) => s + l.questions.length, 0);

            return (
              <section
                key={ch.id}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
              >
                {/* Chapter Banner */}
                <div className="flex flex-col gap-2 border-b border-slate-100 bg-gradient-to-r from-[#123b6d] to-[#1e528d] px-6 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-sky-200">
                      <Layers className="h-3.5 w-3.5" />
                      <span>{ch.domain}</span>
                      <span>•</span>
                      <span>{ch.lessons.length} bài học chính thức</span>
                    </div>
                    <h2 className="mt-0.5 text-lg font-bold">
                      Chương {ch.romanNumber}. {ch.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChapterId(ch.id);
                      setActiveTab("exercises");
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25 sm:self-center"
                  >
                    <ListChecks className="h-3.5 w-3.5" />
                    Xem {chapterQCount} bài tập chương {ch.romanNumber}
                  </button>
                </div>

                <div className="space-y-5 p-6">
                  {/* Bảng công thức nhanh toàn chương */}
                  {chapterFormulas.length > 0 && (
                    <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#123b6d]">
                        <Sparkles className="h-4 w-4 text-[#38a3e8]" />
                        Bảng công thức trọng tâm Chương {ch.romanNumber}
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {chapterFormulas.map((f, idx) => (
                          <div
                            key={`${ch.id}-f-${idx}`}
                            className="rounded-xl border border-sky-100 bg-white p-3"
                          >
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#123b6d]">{f.name}</span>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">
                                {f.lessonNumber}
                              </span>
                            </div>
                            <div className="overflow-x-auto text-sm text-slate-800">
                              <MathText text={`$$${f.latex}$$`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Chi tiết lý thuyết & dạng toán theo từng bài */}
                  <div className="space-y-3">
                    {ch.lessons.map((ls) => {
                      const isExpanded = expandedLessons[ls.id] ?? true;
                      return (
                        <div
                          key={ls.id}
                          className="rounded-xl border border-slate-200/80 bg-[#fafcff]"
                        >
                          <div className="flex items-center justify-between gap-3 px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleLessonExpand(ls.id)}
                              className="flex flex-1 items-center gap-2.5 text-left"
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                              ) : (
                                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                              )}
                              <div>
                                <span className="font-bold text-[#123b6d]">
                                  {ls.lessonNumber}: {ls.title}
                                </span>
                                <span className="ml-2 text-xs text-slate-500">
                                  ({ls.knowledgeContents.length} lý thuyết • {ls.mathTypes.length} dạng toán • {ls.questions.length} câu hỏi)
                                </span>
                              </div>
                            </button>
                            <Link
                              href={`/chuong-trinh/${ls.id}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#123b6d] hover:border-[#38a3e8]"
                            >
                              Chi tiết bài
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          </div>

                          {isExpanded && (
                            <div className="space-y-4 border-t border-slate-100 bg-white p-4">
                              {/* KnowledgeContents */}
                              {ls.knowledgeContents.length > 0 && (
                                <div className="space-y-3">
                                  {ls.knowledgeContents.map((kc) => {
                                    const badge =
                                      SECTION_BADGE[kc.sectionType] ?? SECTION_BADGE.THEORY;
                                    return (
                                      <div
                                        key={kc.id}
                                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                                      >
                                        <div className="mb-2 flex flex-wrap items-center gap-2">
                                          <span
                                            className={cn(
                                              "rounded-md px-2 py-0.5 text-[11px] font-semibold",
                                              badge.cls
                                            )}
                                          >
                                            {badge.label}
                                          </span>
                                          <h4 className="text-sm font-bold text-slate-800">
                                            {kc.title}
                                          </h4>
                                        </div>
                                        <div className="space-y-1.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                                          <MathText text={kc.content} />
                                        </div>
                                        {kc.tutorNote && (
                                          <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                            <span>
                                              <strong>Lưu ý giảng dạy:</strong>{" "}
                                              <MathText text={kc.tutorNote} />
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* MathTypes summary */}
                              {ls.mathTypes.length > 0 && (
                                <div>
                                  <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                    Dạng toán trọng tâm của {ls.lessonNumber}
                                  </div>
                                  <div className="grid gap-2 md:grid-cols-2">
                                    {ls.mathTypes.map((mt) => (
                                      <div
                                        key={mt.id}
                                        className="rounded-xl border border-slate-200/70 bg-white p-3 text-xs"
                                      >
                                        <div className="font-semibold text-[#123b6d]">
                                          <MathText text={mt.name} />
                                        </div>
                                        {mt.method && (
                                          <div className="mt-1 text-slate-600 line-clamp-2">
                                            <MathText text={mt.method} />
                                          </div>
                                        )}
                                        {mt.tips && (
                                          <div className="mt-1.5 text-amber-700">
                                            <strong>Tip:</strong> <MathText text={mt.tips} />
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 2: BÀI TẬP ÔN TẬP CHIA THEO CHƯƠNG & 4 PHẦN 7991 ==================== */}
      {activeTab === "exercises" && (
        <div className="space-y-4">
          {/* Toolbar lọc */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(FORMAT_7991_META) as Format7991Key[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFormatFilter(key);
                      setVisibleLimit(20);
                    }}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                      formatFilter === key
                        ? "bg-[#123b6d] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                  >
                    {FORMAT_7991_META[key].short}
                  </button>
                ))}

                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="ALL">Mọi mức độ</option>
                  <option value="NHAN_BIET">Nhận biết</option>
                  <option value="THONG_HIEU">Thông hiểu</option>
                  <option value="VAN_DUNG">Vận dụng</option>
                  <option value="VAN_DUNG_CAO">Vận dụng cao</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm đề bài, mã câu..."
                    className="w-52 rounded-lg border border-slate-200 py-1.5 pr-3 pl-8 text-xs focus:border-[#38a3e8] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowSolutions((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {showSolutions ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showSolutions ? "Ẩn lời giải" : "Hiện lời giải"}
                </button>
              </div>
            </div>

            {/* Bulk selection bar */}
            {selectedQuestionIds.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#e6f4fe] px-4 py-2.5">
                <span className="text-xs font-semibold text-[#123b6d]">
                  Đã chọn {selectedQuestionIds.length} câu hỏi ôn tập {currentSemester.name}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedQuestionIds([])}
                    className="text-xs font-medium text-slate-600 hover:underline"
                  >
                    Bỏ chọn
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateWorksheetFromSelection}
                    disabled={creatingWorksheet}
                    className="rounded-lg bg-[#123b6d] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0d2d54] disabled:opacity-60"
                  >
                    {creatingWorksheet ? "Đang lưu..." : "Lưu thành Phiếu ôn tập"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Danh sách câu hỏi */}
          <div className="text-xs font-medium text-slate-500">
            Hiển thị {Math.min(visibleLimit, filteredQuestions.length)} / {filteredQuestions.length} câu hỏi phù hợp
          </div>

          <div className="space-y-3">
            {filteredQuestions.slice(0, visibleLimit).map((q, index) => {
              const diff = DIFFICULTY_META[q.difficulty] ?? DIFFICULTY_META.THONG_HIEU;
              const grp = get7991Group(q.questionType);
              const checked = selectedQuestionIds.includes(q.id);
              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-2xl border bg-white p-5 shadow-sm transition",
                    checked ? "border-[#38a3e8] ring-1 ring-[#38a3e8]/30" : "border-slate-200/80"
                  )}
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSelectQuestion(q.id)}
                        className="text-slate-400 hover:text-[#123b6d]"
                        title="Chọn câu hỏi vào phiếu ôn tập"
                      >
                        {checked ? (
                          <CheckSquare className="h-4 w-4 text-[#38a3e8]" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                      <span className="rounded-md bg-[#123b6d] px-2 py-0.5 text-xs font-bold text-white">
                        Câu {index + 1}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{q.code}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        Chương {q.chapterRoman} • {q.lessonNumber}
                      </span>
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-[#0284c7]">
                        {FORMAT_7991_META[grp].short}
                      </span>
                      <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-semibold", diff.badgeClass)}>
                        {diff.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">{q.source}</span>
                  </div>

                  {/* Đề bài */}
                  <div className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                    <MathText text={q.content} />
                  </div>

                  {/* Phương án (nếu có) */}
                  {q.answers.length > 0 && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.answers.map((a) => (
                        <div
                          key={a.id}
                          className={cn(
                            "rounded-xl border px-3 py-2 text-sm",
                            showSolutions && a.isCorrect
                              ? "border-emerald-300 bg-emerald-50/70 font-medium text-emerald-900"
                              : "border-slate-200/70 bg-slate-50/50 text-slate-700"
                          )}
                        >
                          <span className="mr-1.5 font-bold">{a.label}.</span>
                          <MathText text={a.content} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Đáp án & Lời giải chi tiết */}
                  {showSolutions && (
                    <div className="mt-3.5 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 text-xs leading-relaxed text-slate-700">
                      <div className="mb-1 font-bold text-emerald-800">
                        Đáp án: <MathText text={q.correctAnswer} />
                      </div>
                      {q.stepByStepSolution && (
                        <div className="whitespace-pre-line">
                          <MathText text={q.stepByStepSolution} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {visibleLimit < filteredQuestions.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 20)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-[#123b6d] hover:border-[#38a3e8]"
              >
                Tải thêm câu hỏi ({filteredQuestions.length - visibleLimit} câu còn lại)
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: TẠO NHANH ĐỀ ÔN TẬP CHUẨN CÔNG VĂN 7991 ==================== */}
      {activeTab === "exam7991" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#38a3e8]" />
              <h2 className="text-lg font-bold text-[#123b6d]">
                Cấu trúc Đề ôn tập {currentSemester.name} chuẩn Công văn 7991/BGDĐT-GDTrH
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Hệ thống tự động bốc câu hỏi <strong>phân bổ đều qua tất cả {semesterStats.chapters} chương của {currentSemester.name}</strong>, chống trùng lặp và lưu trực tiếp vào Kho Đề thi để gia sư in ấn hoặc trộn mã đề.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                <div className="text-xs font-bold uppercase text-[#123b6d]">Phần I (3,0 điểm)</div>
                <div className="mt-1 text-base font-bold text-slate-800">
                  12 câu Trắc nghiệm 4 lựa chọn
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  0,25 điểm/câu • Hiện có {semesterStats.tn} câu sẵn sàng
                </div>
              </div>
              <div className="rounded-xl border border-purple-100 bg-purple-50/40 p-4">
                <div className="text-xs font-bold uppercase text-purple-700">Phần II (2,0 điểm)</div>
                <div className="mt-1 text-base font-bold text-slate-800">
                  2 câu Trắc nghiệm Đúng / Sai
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  1,0 điểm/câu (4 ý a,b,c,d) • Hiện có {semesterStats.ds} câu sẵn sàng
                </div>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
                <div className="text-xs font-bold uppercase text-amber-700">Phần III (2,0 điểm)</div>
                <div className="mt-1 text-base font-bold text-slate-800">
                  4 câu Trả lời ngắn
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  0,5 điểm/câu • Hiện có {semesterStats.tln} câu sẵn sàng
                </div>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                <div className="text-xs font-bold uppercase text-emerald-700">Phần IV (3,0 điểm)</div>
                <div className="mt-1 text-base font-bold text-slate-800">
                  3 câu Tự luận
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  1,0 điểm/câu • Hiện có {semesterStats.tl} câu sẵn sàng
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleGenerateExam7991}
                disabled={generatingExam}
                className="inline-flex items-center gap-2 rounded-xl bg-[#123b6d] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d2d54] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4 text-[#38a3e8]" />
                {generatingExam
                  ? "Đang tổng hợp đề..."
                  : `Tạo ngay Đề ôn tập ${currentSemester.name} (90 phút — 10đ)`}
              </button>

              <Link
                href="/de-thi"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-[#38a3e8]"
              >
                Mở Kho Đề thi & Trộn mã đề
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Kết quả đề vừa tạo */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-[#123b6d]">Đề ôn tập vừa tạo</h3>
            {createdExam ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Đã lưu vào Kho Đề thi
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900">
                    {createdExam.title}
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {createdExam.durationMinutes} phút
                    </span>
                    <span>•</span>
                    <span>{createdExam.summary.total} câu</span>
                    <span>•</span>
                    <span>{createdExam.totalPoints} điểm</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-600">
                    Cơ cấu: {createdExam.summary.tn} TN + {createdExam.summary.ds} Đ/S +{" "}
                    {createdExam.summary.tln} TLN + {createdExam.summary.tl} TL
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleExportCreatedExamDocx("student")}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#38a3e8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#238fd4]"
                  >
                    <FileDown className="h-4 w-4" />
                    Xuất Đề học sinh (.docx)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportCreatedExamDocx("tutor")}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#123b6d] bg-white px-4 py-2.5 text-xs font-semibold text-[#123b6d] hover:bg-slate-50"
                  >
                    <FileDown className="h-4 w-4" />
                    Xuất Đáp án & Lời giải Gia sư (.docx)
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                Bấm nút <strong>Tạo ngay Đề ôn tập</strong> bên trái để sinh đề 90 phút chuẩn Công văn 7991 và xuất file Word cho học sinh / gia sư.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
