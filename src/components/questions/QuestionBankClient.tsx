"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Upload,
  Search,
  Star,
  Heart,
  Copy,
  Pencil,
  Trash2,
  Eye,
  LayoutList,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  FilePlus2,
  ShieldCheck,
  XCircle,
  X,
} from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import { DIFFICULTY_META, QUESTION_TYPE_META } from "@/lib/question-constants";
import { cn, safeJsonParse } from "@/lib/utils";
import { QuestionFormModal } from "./QuestionFormModal";
import { ImportQuestionsModal } from "./ImportQuestionsModal";

export interface QuestionBankItem {
  id: string;
  code: string;
  lessonId: string;
  mathTypeId: string | null;
  content: string;
  imageUrl: string | null;
  difficulty: string;
  questionType: string;
  correctAnswer: string;
  stepByStepSolution: string;
  appliedFormulas: string;
  solvingMethod: string;
  distractorAnalysis: string;
  estimatedMinutes: number;
  source: string;
  tutorNote: string;
  aiStatus?: string;
  isImportant: boolean;
  isFavorite: boolean;
  lesson: {
    id: string;
    code: string;
    lessonNumber: string;
    title: string;
    chapter: {
      id: string;
      romanNumber: string;
      title: string;
      semesterId: string;
      semester: { name: string };
    };
  };
  mathType: { id: string; name: string } | null;
  answers: Array<{
    id: string;
    label: string;
    content: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export interface ChapterOptionItem {
  id: string;
  romanNumber: string;
  title: string;
  semesterName: string;
}

export interface LessonOptionItem {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  chapterId: string;
  chapterRoman: string;
  mathTypes: Array<{ id: string; name: string }>;
}

interface QuestionBankClientProps {
  initialQuestions: QuestionBankItem[];
  chapters: ChapterOptionItem[];
  lessons: LessonOptionItem[];
}

export function QuestionBankClient({
  initialQuestions,
  chapters,
  lessons,
}: QuestionBankClientProps) {
  const router = useRouter();
  const [questions, setQuestions] = useState<QuestionBankItem[]>(initialQuestions);
  const [bankTab, setBankTab] = useState<"approved" | "pending">("approved");
  const [visibleLimit, setVisibleLimit] = useState(15);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [creatingWorksheet, setCreatingWorksheet] = useState(false);

  // AI Generate modal state
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLessonId, setAiLessonId] = useState(lessons[0]?.id ?? "");
  const [aiDifficulty, setAiDifficulty] = useState("THONG_HIEU");
  const [aiType, setAiType] = useState("TRAC_NGHIEM");
  const [aiGoal, setAiGoal] = useState("");
  const [generatingAi, setGeneratingAi] = useState(false);

  const [search, setSearch] = useState("");
  const [chapterFilter, setChapterFilter] = useState("");
  const [lessonFilter, setLessonFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [onlyImportant, setOnlyImportant] = useState(false);
  const [onlyFavorite, setOnlyFavorite] = useState(false);

  const [viewMode, setViewMode] = useState<"manage" | "examPreview">("manage");
  const [previewShowAnswers, setPreviewShowAnswers] = useState(false);
  const [expandedSol, setExpandedSol] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionBankItem | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const lessonsInChapter = useMemo(() => {
    if (!chapterFilter) return lessons;
    return lessons.filter((l) => l.chapterId === chapterFilter);
  }, [lessons, chapterFilter]);

  const pendingCount = useMemo(
    () => questions.filter((q) => q.aiStatus === "PENDING_REVIEW").length,
    [questions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      const status = item.aiStatus ?? "APPROVED";
      if (bankTab === "approved" && status !== "APPROVED") return false;
      if (bankTab === "pending" && status !== "PENDING_REVIEW") return false;
      if (chapterFilter && item.lesson.chapter.id !== chapterFilter) return false;
      if (lessonFilter && item.lessonId !== lessonFilter) return false;
      if (difficultyFilter && item.difficulty !== difficultyFilter) return false;
      if (typeFilter && item.questionType !== typeFilter) return false;
      if (onlyImportant && !item.isImportant) return false;
      if (onlyFavorite && !item.isFavorite) return false;
      if (q) {
        const hit =
          item.content.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q) ||
          item.lesson.title.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    questions,
    bankTab,
    search,
    chapterFilter,
    lessonFilter,
    difficultyFilter,
    typeFilter,
    onlyImportant,
    onlyFavorite,
  ]);

  const displayedQuestions = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  const handleModerate = async (id: string, nextStatus: "APPROVED" | "REJECTED") => {
    const res = await fetch(`/api/questions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aiStatus: nextStatus, isVerified: nextStatus === "APPROVED" }),
    });
    if (res.ok) {
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, aiStatus: nextStatus } : q))
      );
      notify(
        nextStatus === "APPROVED"
          ? "Đã duyệt câu hỏi AI vào Ngân hàng chính thức!"
          : "Đã từ chối câu hỏi AI."
      );
    }
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingAi(true);
    try {
      const res = await fetch("/api/questions/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: aiLessonId,
          difficulty: aiDifficulty,
          questionType: aiType,
          customGoal: aiGoal,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setQuestions((prev) => [created, ...prev]);
        setAiModalOpen(false);
        setAiGoal("");
        setBankTab("pending");
        notify(`AI đã tạo câu ${created.code} ở trạng thái Chờ duyệt. Gia sư hãy kiểm tra trước khi duyệt!`);
      }
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleCreateWorksheet = async () => {
    if (selectedIds.length === 0) return;
    setCreatingWorksheet(true);
    try {
      const res = await fetch("/api/exercise-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Phiếu bài tập Toán 11 tuyển chọn (${selectedIds.length} câu)`,
          mode: "MIXED",
          estimatedMinutes: Math.max(15, selectedIds.length * 4),
          totalPoints: 10,
          questionIds: selectedIds,
        }),
      });
      if (res.ok) {
        setSelectedIds([]);
        notify(`Đã tạo Phiếu bài tập (${selectedIds.length} câu)! Đang mở trang Luyện tập...`);
        setTimeout(() => router.push("/luyen-tap"), 700);
      }
    } finally {
      setCreatingWorksheet(false);
    }
  };

  const counts = useMemo(() => {
    const approved = questions.filter((q) => (q.aiStatus ?? "APPROVED") === "APPROVED");
    return {
      total: approved.length,
      NB: approved.filter((q) => q.difficulty === "NHAN_BIET").length,
      TH: approved.filter((q) => q.difficulty === "THONG_HIEU").length,
      VD: approved.filter((q) => q.difficulty === "VAN_DUNG").length,
      VDC: approved.filter((q) => q.difficulty === "VAN_DUNG_CAO").length,
    };
  }, [questions]);

  const resetFilters = () => {
    setSearch("");
    setChapterFilter("");
    setLessonFilter("");
    setDifficultyFilter("");
    setTypeFilter("");
    setOnlyImportant(false);
    setOnlyFavorite(false);
  };

  const refreshFromApi = async () => {
    const res = await fetch("/api/questions");
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions ?? []);
    }
  };

  const toggleFlag = async (
    item: QuestionBankItem,
    field: "isImportant" | "isFavorite"
  ) => {
    const nextVal = !item[field];
    setQuestions((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, [field]: nextVal } : q))
    );
    await fetch(`/api/questions/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextVal }),
    });
  };

  const handleDuplicate = async (id: string) => {
    const res = await fetch(`/api/questions/${id}/duplicate`, { method: "POST" });
    if (res.ok) {
      const cloned = await res.json();
      setQuestions((prev) => [cloned, ...prev]);
      notify(`Đã nhân bản câu hỏi thành ${cloned.code}.`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn chắc chắn muốn xóa câu hỏi này khỏi Ngân hàng?")) return;
    const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      notify("Đã xóa câu hỏi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-slate-500">
            <Link href="/" className="hover:text-[#123b6d]">
              Tổng quan
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Ngân hàng bài tập</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Ngân hàng bài tập Toán 11
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Nguồn câu hỏi dùng chung cho mọi bộ luyện tập và đề kiểm tra — đầy đủ lời giải từng bước.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50/80 px-3.5 text-[13px] font-semibold text-purple-800 hover:bg-purple-100"
          >
            <Sparkles className="h-4 w-4" />
            <span>AI tạo câu hỏi</span>
          </button>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4 text-[#38a3e8]" />
            <span>Import Excel</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode((m) => (m === "manage" ? "examPreview" : "manage"))
            }
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[13px] font-semibold transition",
              viewMode === "examPreview"
                ? "border-[#38a3e8] bg-sky-50 text-[#123b6d]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            {viewMode === "examPreview" ? (
              <>
                <LayoutList className="h-4 w-4 text-[#123b6d]" />
                <span>Chế độ quản lý</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 text-[#38a3e8]" />
                <span>Xem trước như đề in</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingQuestion(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm câu hỏi</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Thống kê 4 mức độ */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Tổng câu hỏi", val: counts.total, color: "text-[#123b6d]" },
          { label: "Nhận biết", val: counts.NB, color: "text-emerald-700" },
          { label: "Thông hiểu", val: counts.TH, color: "text-sky-700" },
          { label: "Vận dụng", val: counts.VD, color: "text-amber-700" },
          { label: "Vận dụng cao", val: counts.VDC, color: "text-rose-700" },
        ].map((stat, idx) => (
          <div key={idx} className="tutor-card px-4 py-3.5">
            <p className="text-[12px] font-medium text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-[24px] font-bold ${stat.color}`}>{stat.val}</p>
          </div>
        ))}
      </section>

      {/* Tab Chính thức vs Chờ duyệt AI + Nút tạo phiếu từ câu đã chọn */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBankTab("approved");
              setVisibleLimit(15);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition",
              bankTab === "approved"
                ? "bg-[#123b6d] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <span>Ngân hàng chính thức ({questions.filter((q) => (q.aiStatus ?? "APPROVED") === "APPROVED").length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBankTab("pending");
              setVisibleLimit(15);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition",
              bankTab === "pending"
                ? "bg-purple-700 text-white"
                : "border border-purple-200 bg-purple-50/70 text-purple-800 hover:bg-purple-100"
            )}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Kiểm duyệt AI ({pendingCount} chờ duyệt)</span>
          </button>
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            disabled={creatingWorksheet}
            onClick={handleCreateWorksheet}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>
              {creatingWorksheet ? "Đang tạo phiếu..." : `Tạo Phiếu bài tập (${selectedIds.length} câu)`}
            </span>
          </button>
        )}
      </div>

      {/* Bộ lọc đa chiều */}
      <section className="tutor-card space-y-3 p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo nội dung đề bài, mã câu hỏi, nguồn..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] pr-3 pl-9 text-[13px] outline-none focus:border-[#38a3e8] focus:bg-white"
            />
          </div>

          <select
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value);
              setLessonFilter("");
            }}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none focus:border-[#38a3e8]"
            aria-label="Lọc theo chương"
          >
            <option value="">Tất cả các chương</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Chương {ch.romanNumber}: {ch.title}
              </option>
            ))}
          </select>

          <select
            value={lessonFilter}
            onChange={(e) => setLessonFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none focus:border-[#38a3e8]"
            aria-label="Lọc theo bài học"
          >
            <option value="">Tất cả bài học</option>
            {lessonsInChapter.map((l) => (
              <option key={l.id} value={l.id}>
                {l.lessonNumber}. {l.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none focus:border-[#38a3e8]"
              aria-label="Lọc theo độ khó"
            >
              <option value="">Mọi độ khó</option>
              {Object.entries(DIFFICULTY_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none focus:border-[#38a3e8]"
              aria-label="Lọc theo hình thức"
            >
              <option value="">Mọi hình thức (10 loại)</option>
              {Object.entries(QUESTION_TYPE_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyImportant((v) => !v)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-semibold transition",
                onlyImportant
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              <Star className={cn("h-3.5 w-3.5", onlyImportant && "fill-amber-500 text-amber-500")} />
              <span>Quan trọng</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorite((v) => !v)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-semibold transition",
                onlyFavorite
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", onlyFavorite && "fill-rose-500 text-rose-500")} />
              <span>Yêu thích</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-[12.5px] text-slate-500">
            <span>
              Hiển thị <strong className="text-slate-900">{filtered.length}</strong> /{" "}
              {questions.length} câu
            </span>
            {(search ||
              chapterFilter ||
              lessonFilter ||
              difficultyFilter ||
              typeFilter ||
              onlyImportant ||
              onlyFavorite) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#0284c7] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Xóa lọc</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* DANH SÁCH CÂU HỎI HOẶC XEM TRƯỚC ĐỀ IN */}
      {filtered.length === 0 ? (
        <div className="tutor-card p-10 text-center text-sm text-slate-500">
          Không tìm thấy câu hỏi nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : viewMode === "examPreview" ? (
        /* CHẾ ĐỘ XEM TRƯỚC GIỐNG ĐỀ IN */
        <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-md">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#123b6d] pb-4">
            <div>
              <p className="text-[12px] font-bold tracking-wider text-slate-500 uppercase">
                XEM TRƯỚC ĐỊNH DẠNG ĐỀ KIỂM TRA — TOÁN 11 KNTT
              </p>
              <h2 className="mt-1 text-[20px] font-bold text-[#123b6d]">
                BỘ CÂU HỎI ĐANG LỌC ({filtered.length} CÂU)
              </h2>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#eef3f9] px-3.5 py-2 text-[13px] font-semibold text-[#123b6d]">
              <input
                type="checkbox"
                checked={previewShowAnswers}
                onChange={(e) => setPreviewShowAnswers(e.target.checked)}
              />
              <span>Hiển thị đáp án & lời giải</span>
            </label>
          </div>

          <div className="space-y-6 text-[14.5px] leading-relaxed text-slate-900">
            {filtered.map((q, idx) => (
              <div key={q.id} className="space-y-2 border-b border-slate-100 pb-5 last:border-none">
                <div>
                  <span className="font-bold text-[#123b6d]">Câu {idx + 1}. </span>
                  <MathText text={q.content} />
                </div>
                {q.answers.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 pl-4 sm:grid-cols-2">
                    {q.answers.map((a) => (
                      <div key={a.id}>
                        <span className="font-bold">{a.label}. </span>
                        <MathText text={a.content} />
                      </div>
                    ))}
                  </div>
                )}
                {previewShowAnswers && (
                  <div className="mt-2 rounded-xl bg-emerald-50/70 p-3.5 text-[13.5px]">
                    <p className="font-bold text-emerald-800">
                      Đáp án: <MathText text={q.correctAnswer} />
                    </p>
                    <div className="mt-1 text-slate-700">
                      <MathText text={q.stepByStepSolution} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* CHẾ ĐỘ QUẢN LÝ NGÂN HÀNG CÂU HỎI */
        <section className="space-y-4">
          {displayedQuestions.map((q) => {
            const diff = DIFFICULTY_META[q.difficulty] ?? DIFFICULTY_META.THONG_HIEU;
            const qType = QUESTION_TYPE_META[q.questionType] ?? QUESTION_TYPE_META.TRAC_NGHIEM;
            const solOpen = expandedSol[q.id] ?? false;
            const formulas = safeJsonParse<string[]>(q.appliedFormulas, []);
            const isSelected = selectedIds.includes(q.id);

            return (
              <article
                key={q.id}
                className={cn("tutor-card p-5", isSelected && "border-[#123b6d] ring-1 ring-[#123b6d]/30")}
              >
                {/* Top Meta Row */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          isSelected ? prev.filter((x) => x !== q.id) : [...prev, q.id]
                        )
                      }
                      aria-label={`Chọn câu ${q.code}`}
                    />
                    <span className="rounded-md bg-[#eef3f9] px-2 py-0.5 font-mono text-[11px] font-bold text-[#123b6d]">
                      {q.code}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        diff.badgeClass
                      )}
                    >
                      {diff.label}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        qType.badgeClass
                      )}
                    >
                      {qType.label}
                    </span>
                    <span className="text-[12px] text-slate-500">
                      Chương {q.lesson.chapter.romanNumber} · {q.lesson.lessonNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {q.estimatedMinutes} phút
                    </span>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleFlag(q, "isImportant")}
                      title="Đánh dấu quan trọng"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          q.isImportant && "fill-amber-400 text-amber-500"
                        )}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlag(q, "isFavorite")}
                      title="Thêm vào yêu thích"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                    >
                      <Heart
                        className={cn(
                          "h-4 w-4",
                          q.isFavorite && "fill-rose-500 text-rose-500"
                        )}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(q.id)}
                      title="Nhân bản câu hỏi"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#123b6d]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuestion(q);
                        setFormOpen(true);
                      }}
                      title="Chỉnh sửa"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#123b6d]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      title="Xóa"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Nội dung đề bài */}
                <div className="text-[15px] leading-relaxed text-slate-900">
                  <MathText text={q.content} />
                </div>

                {/* Phương án lựa chọn */}
                {q.answers.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.answers.map((ans) => (
                      <div
                        key={ans.id}
                        className={cn(
                          "rounded-xl border px-3.5 py-2 text-[13.5px]",
                          ans.isCorrect
                            ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                            : "border-slate-100 bg-[#f7f9fc] text-slate-700"
                        )}
                      >
                        <span className="font-bold">{ans.label}. </span>
                        <MathText text={ans.content} />
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer bar + Toggle Lời giải chi tiết */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[12.5px]">
                  <div className="flex flex-wrap items-center gap-3 text-slate-500">
                    <span>
                      Đáp án:{" "}
                      <strong className="text-emerald-700">
                        <MathText text={q.correctAnswer} />
                      </strong>
                    </span>
                    <span>•</span>
                    <span>Nguồn: {q.source}</span>
                    {q.mathType && (
                      <>
                        <span>•</span>
                        <span className="text-[#0284c7]">Dạng: {q.mathType.name}</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSol((prev) => ({ ...prev, [q.id]: !solOpen }))
                    }
                    className="inline-flex items-center gap-1 font-semibold text-[#123b6d] hover:text-[#38a3e8]"
                  >
                    <span>{solOpen ? "Thu gọn lời giải" : "Xem lời giải chi tiết"}</span>
                    {solOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Thanh duyệt AI nếu câu hỏi đang ở trạng thái PENDING_REVIEW */}
                {q.aiStatus === "PENDING_REVIEW" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-purple-200 bg-purple-50/70 px-4 py-2.5 text-[12.5px]">
                    <span className="font-semibold text-purple-900">
                      Nội dung do AI tạo — chưa vào ngân hàng chính thức
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleModerate(q.id, "APPROVED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Duyệt vào kho</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(q.id, "REJECTED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Từ chối</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Expanded Detailed Solution */}
                {solOpen && (
                  <div className="mt-3 space-y-3 rounded-xl bg-[#f7f9fc] p-4 text-[13.5px]">
                    <div>
                      <p className="text-[11.5px] font-bold text-[#123b6d] uppercase">
                        Lời giải từng bước
                      </p>
                      <div className="mt-1 leading-relaxed text-slate-800">
                        <MathText text={q.stepByStepSolution} />
                      </div>
                    </div>

                    {q.solvingMethod && (
                      <div>
                        <p className="text-[11.5px] font-bold text-[#0284c7] uppercase">
                          Phương pháp giải
                        </p>
                        <p className="mt-0.5 text-slate-700">{q.solvingMethod}</p>
                      </div>
                    )}

                    {formulas.length > 0 && (
                      <div>
                        <p className="text-[11.5px] font-bold text-slate-600 uppercase">
                          Công thức áp dụng
                        </p>
                        <div className="mt-1 flex flex-wrap gap-3 overflow-x-auto">
                          {formulas.map((f, i) => (
                            <span key={i} className="rounded-lg bg-white px-3 py-1.5 shadow-2xs">
                              <MathFormula latex={f} />
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {q.distractorAnalysis && (
                      <div className="rounded-lg bg-amber-50/70 p-3 text-[13px] text-amber-950">
                        <strong>Phân tích phương án sai: </strong>
                        <MathText text={q.distractorAnalysis} />
                      </div>
                    )}

                    {q.tutorNote && (
                      <div className="rounded-lg bg-[#f3e8ff]/70 p-3 text-[13px] text-purple-950">
                        <strong>Ghi chú gia sư: </strong>
                        {q.tutorNote}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          {filtered.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 15)}
                className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-[13.5px] font-semibold text-[#123b6d] shadow-2xs hover:bg-[#eef3f9]"
              >
                Tải thêm câu hỏi (đang hiện {displayedQuestions.length} / {filtered.length} câu)
              </button>
            </div>
          )}
        </section>
      )}

      {/* Modal AI tạo câu hỏi (Chờ duyệt) */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-purple-800">
                <Sparkles className="h-5 w-5" />
                <h2 className="text-[17px] font-bold">AI tạo câu hỏi Toán 11 (Chờ duyệt)</h2>
              </div>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAiGenerate} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Bài học Toán 11 *
                </label>
                <select
                  value={aiLessonId}
                  onChange={(e) => setAiLessonId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                >
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.chapterRoman} · {l.lessonNumber}. {l.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">Độ khó</label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  >
                    {Object.entries(DIFFICULTY_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">Hình thức</label>
                  <select
                    value={aiType}
                    onChange={(e) => setAiType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  >
                    {Object.entries(QUESTION_TYPE_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Yêu cầu cụ thể (dạng toán / cách hỏi / thực tế)
                </label>
                <textarea
                  rows={2}
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  placeholder="VD: Tạo câu hỏi thực tế về lãi kép ứng dụng cấp số nhân..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>
              <p className="rounded-xl bg-purple-50 px-3 py-2 text-[12px] text-purple-900">
                Câu hỏi AI tạo ra sẽ nằm ở mục <strong>Kiểm duyệt AI (Chờ duyệt)</strong> để gia sư
                kiểm tra đáp án và lời giải trước khi đưa vào Ngân hàng chính thức.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAiModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={generatingAi}
                  className="rounded-xl bg-purple-700 px-5 py-2 text-[13px] font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
                >
                  {generatingAi ? "AI đang tạo..." : "Tạo bản nháp chờ duyệt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modals */}
      <QuestionFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingQuestion={editingQuestion}
        lessons={lessons}
        onSaved={(saved, isEdit) => {
          setQuestions((prev) =>
            isEdit ? prev.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...prev]
          );
          notify(isEdit ? `Đã cập nhật câu hỏi ${saved.code}.` : `Đã thêm câu hỏi ${saved.code}.`);
        }}
      />

      <ImportQuestionsModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        lessons={lessons}
        onImported={async (count) => {
          await refreshFromApi();
          notify(`Đã import thành công ${count} câu hỏi từ tệp Excel/CSV.`);
        }}
      />
    </div>
  );
}
