"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  FileSpreadsheet,
  Shuffle,
  FileDown,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  Bookmark,
  Clock,
  BookOpen,
  Layers,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  ExternalLink,
} from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import { ZoomableImage } from "@/components/shared/ZoomableImage";
import { DIFFICULTY_META } from "@/lib/question-constants";
import { cn, safeJsonParse } from "@/lib/utils";

type ExamPartKey = "PHAN_I" | "PHAN_II" | "PHAN_III" | "PHAN_IV";

const EXAM_PART_META: Record<ExamPartKey, { heading: string; subtitle: string }> = {
  PHAN_I: {
    heading: "PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn",
    subtitle: "Mỗi câu hỏi thí sinh chỉ chọn một phương án đúng.",
  },
  PHAN_II: {
    heading: "PHẦN II. Câu trắc nghiệm đúng – sai",
    subtitle: "Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.",
  },
  PHAN_III: {
    heading: "PHẦN III. Câu trắc nghiệm trả lời ngắn",
    subtitle: "Thí sinh điền kết quả số vào phiếu trả lời.",
  },
  PHAN_IV: {
    heading: "PHẦN IV. Tự luận",
    subtitle: "Trình bày chi tiết lời giải theo từng bước.",
  },
};

function getExamPartKey(questionType?: string): ExamPartKey {
  if (questionType === "DUNG_SAI") return "PHAN_II";
  if (
    questionType === "TRA_LOI_NGAN" ||
    questionType === "DIEN_KET_QUA" ||
    questionType === "DIEN_KHUYET"
  ) {
    return "PHAN_III";
  }
  if (
    questionType === "TU_LUAN" ||
    questionType === "CHUNG_MINH" ||
    questionType === "THUC_TE" ||
    questionType === "TIM_LOI_SAI" ||
    questionType === "HOAN_THIEN"
  ) {
    return "PHAN_IV";
  }
  return "PHAN_I";
}

export interface SimilarQuestionItem {
  id: string;
  code: string;
  content: string;
  imageUrl?: string | null;
  difficulty: string;
  questionType: string;
  correctAnswer: string;
  stepByStepSolution: string;
  answers: Array<{ label: string; content: string; isCorrect: boolean }>;
}

const EXAM_TYPE_LABELS: Record<string, { label: string; defaultMinutes: number }> = {
  THUONG_XUYEN: { label: "Kiểm tra thường xuyên", defaultMinutes: 15 },
  "15_PHUT": { label: "Kiểm tra 15 phút", defaultMinutes: 15 },
  CHUONG: { label: "Kiểm tra tổng hợp chương", defaultMinutes: 45 },
  GIUA_HK1: { label: "Giữa Học kỳ I", defaultMinutes: 90 },
  CUOI_HK1: { label: "Cuối Học kỳ I", defaultMinutes: 90 },
  GIUA_HK2: { label: "Giữa Học kỳ II", defaultMinutes: 90 },
  CUOI_HK2: { label: "Cuối Học kỳ II", defaultMinutes: 90 },
  CUOI_NAM: { label: "Ôn tập cuối năm", defaultMinutes: 90 },
};

export interface ExamItem {
  id: string;
  code: string;
  title: string;
  examType: string;
  schoolYear: string;
  variantCode: string;
  durationMinutes: number;
  totalPoints: number;
  source: string;
  status: string;
  semester: { id: string; name: string } | null;
  questions: Array<{
    id: string;
    orderIndex: number;
    points: number;
    question: {
      id: string;
      code: string;
      content: string;
      imageUrl?: string | null;
      difficulty: string;
      questionType?: string;
      correctAnswer: string;
      stepByStepSolution: string;
      appliedFormulas?: string;
      solvingMethod?: string;
      tutorNote?: string;
      answers: Array<{ label: string; content: string; isCorrect: boolean }>;
      lesson: {
        id?: string;
        code?: string;
        lessonNumber: string;
        title: string;
        keyKnowledge?: string;
        importantFormulas?: string;
        chapter: { romanNumber: string; title: string };
      };
      mathType?: {
        id: string;
        code: string;
        name: string;
        recognitionSigns: string;
        method: string;
        formulas: string;
        tips: string;
        commonMistakes: string;
      } | null;
      similarQuestions?: SimilarQuestionItem[];
    };
  }>;
}

export interface ExamTemplateItem {
  id: string;
  name: string;
  examType: string;
  durationMinutes: number;
  totalPoints: number;
  matrixConfig: string;
  description: string;
}

interface ExamWorkspaceProps {
  initialExams: ExamItem[];
  initialTemplates: ExamTemplateItem[];
  semesters: Array<{ id: string; name: string }>;
  chapters: Array<{ id: string; romanNumber: string; title: string; semesterId: string }>;
}

export function ExamWorkspace({
  initialExams,
  initialTemplates,
  semesters,
  chapters,
}: ExamWorkspaceProps) {
  const [exams, setExams] = useState<ExamItem[]>(initialExams);
  const [templates, setTemplates] = useState<ExamTemplateItem[]>(initialTemplates);
  const [activeTab, setActiveTab] = useState<"list" | "generator" | "templates">("list");
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedExamId, setSelectedExamId] = useState<string>(initialExams[0]?.id ?? "");
  const [showAnswers, setShowAnswers] = useState(false);
  const [openSolutionIds, setOpenSolutionIds] = useState<Record<string, boolean>>({});
  const [openKnowledgeIds, setOpenKnowledgeIds] = useState<Record<string, boolean>>({});
  const [openSimilarIds, setOpenSimilarIds] = useState<Record<string, boolean>>({});
  const [openSimilarSolIds, setOpenSimilarSolIds] = useState<Record<string, boolean>>({});
  const [exporting, setExporting] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const selectExam = (id: string) => {
    setSelectedExamId(id);
    // Luôn ẩn toàn bộ đáp án & bảng kiến thức khi chuyển đề để an toàn khi share màn hình
    setShowAnswers(false);
    setOpenSolutionIds({});
    setOpenKnowledgeIds({});
    setOpenSimilarIds({});
    setOpenSimilarSolIds({});
  };

  const toggleMapKey = (
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
    key: string
  ) => {
    setter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleAllAnswers = () => {
    setShowAnswers((prev) => {
      const next = !prev;
      if (!next) {
        setOpenSolutionIds({});
        setOpenSimilarSolIds({});
      }
      return next;
    });
  };

  // Generator state
  const [title, setTitle] = useState("Đề kiểm tra Giữa Học kỳ I — Toán 11 KNTT");
  const [examType, setExamType] = useState("GIUA_HK1");
  const [semesterId, setSemesterId] = useState(semesters[0]?.id ?? "");
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [totalPoints, setTotalPoints] = useState(10);
  const [nbCount, setNbCount] = useState(3);
  const [thCount, setThCount] = useState(3);
  const [vdCount, setVdCount] = useState(2);
  const [vdcCount, setVdcCount] = useState(1);
  const [variantCount, setVariantCount] = useState(2);
  const [baseVariantCode, setBaseVariantCode] = useState(101);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleAnswers, setShuffleAnswers] = useState(true);
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const filteredExams = useMemo(() => {
    if (!typeFilter) return exams;
    return exams.filter((e) => e.examType === typeFilter);
  }, [exams, typeFilter]);

  const selectedExam = useMemo(
    () =>
      filteredExams.find((e) => e.id === selectedExamId) ?? filteredExams[0] ?? null,
    [filteredExams, selectedExamId]
  );

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError("");
    setGenerating(true);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || "Đề kiểm tra Toán 11 KNTT",
          examType,
          semesterId: semesterId || null,
          chapterIds: selectedChapters,
          durationMinutes: Number(durationMinutes) || 45,
          totalPoints: Number(totalPoints) || 10,
          counts: {
            NHAN_BIET: Number(nbCount) || 0,
            THONG_HIEU: Number(thCount) || 0,
            VAN_DUNG: Number(vdCount) || 0,
            VAN_DUNG_CAO: Number(vdcCount) || 0,
          },
          variantCount: Number(variantCount) || 1,
          baseVariantCode: Number(baseVariantCode) || 101,
          shuffleQuestions,
          shuffleAnswers,
          saveAsTemplate,
          templateName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(data.error || "Không thể tạo đề thi.");
        return;
      }

      const createdList: ExamItem[] = data.createdExams ?? [];
      setExams((prev) => [...createdList, ...prev]);
      if (createdList[0]) setSelectedExamId(createdList[0].id);
      if (data.template) {
        setTemplates((prev) => [data.template, ...prev]);
      }
      setActiveTab("list");
      notify(
        `Đã tạo thành công ${createdList.length} mã đề thi (${createdList
          .map((x) => x.variantCode)
          .join(", ")}) chống trùng câu hỏi!`
      );
    } catch {
      setGenError("Lỗi kết nối máy chủ.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm("Xóa đề kiểm tra này?")) return;
    const res = await fetch(`/api/exams/${id}`, { method: "DELETE" });
    if (res.ok) {
      setExams((prev) => prev.filter((e) => e.id !== id));
      notify("Đã xóa đề kiểm tra.");
    }
  };

  const handleExportExamWord = async (
    examId: string,
    mode: "PAPER_ONLY" | "ANSWER_KEY" | "DETAILED_SOLUTIONS"
  ) => {
    setExporting(mode);
    try {
      const res = await fetch("/api/export/assessment-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "exam", id: examId, mode }),
      });
      if (!res.ok) {
        notify("Xuất đề Word thất bại.");
        return;
      }
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="([^"]+)"/.exec(disp);
      const filename = match?.[1] ?? `de-thi-${mode}.docx`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(`Đã tải xuống ${filename}`);
    } finally {
      setExporting(null);
    }
  };

  const applyTemplate = (tpl: ExamTemplateItem) => {
    const cfg = safeJsonParse<{
      counts?: { NHAN_BIET?: number; THONG_HIEU?: number; VAN_DUNG?: number; VAN_DUNG_CAO?: number };
      chapterIds?: string[];
    }>(tpl.matrixConfig, {});
    setTitle(tpl.name);
    setExamType(tpl.examType);
    setDurationMinutes(tpl.durationMinutes);
    setTotalPoints(tpl.totalPoints);
    if (cfg.counts) {
      setNbCount(cfg.counts.NHAN_BIET ?? 3);
      setThCount(cfg.counts.THONG_HIEU ?? 3);
      setVdCount(cfg.counts.VAN_DUNG ?? 2);
      setVdcCount(cfg.counts.VAN_DUNG_CAO ?? 1);
    }
    if (cfg.chapterIds) setSelectedChapters(cfg.chapterIds);
    setActiveTab("generator");
    notify(`Đã nạp mẫu ma trận "${tpl.name}".`);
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
            <span className="font-medium text-slate-700">Ôn tập & tạo đề thi</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Ôn tập & Trình tạo đề thi
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Sinh đề kiểm tra 15 phút, giữa kỳ, cuối kỳ theo ma trận — tự động trộn nhiều mã đề và xuất Word.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/on-tap-hoc-ky"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#38a3e8] bg-[#e6f4fe] px-4 text-[13px] font-semibold text-[#123b6d] shadow-sm hover:bg-[#d6ecfd]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#38a3e8]" />
            Ôn tập Học kỳ I (Tóm tắt + CV 7991)
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab("generator")}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo đề theo ma trận</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "list" as const, label: `Kho đề kiểm tra (${exams.length})`, icon: FileSpreadsheet },
          { id: "generator" as const, label: "Trình tạo đề tự động & Trộn mã đề", icon: Shuffle },
          { id: "templates" as const, label: `Mẫu ma trận đã lưu (${templates.length})`, icon: Bookmark },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition",
                activeTab === tab.id
                  ? "bg-[#123b6d] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: KHO ĐỀ THI */}
      {activeTab === "list" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <aside className="space-y-3 xl:col-span-4">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700"
              aria-label="Lọc loại đề kiểm tra"
            >
              <option value="">Tất cả kỳ kiểm tra</option>
              {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>

            {filteredExams.length === 0 ? (
              <div className="tutor-card p-6 text-center text-sm text-slate-500">
                Chưa có đề thi nào thuộc loại này.
              </div>
            ) : (
              filteredExams.map((ex) => {
                const active = selectedExam?.id === ex.id;
                return (
                  <div
                    key={ex.id}
                    onClick={() => selectExam(ex.id)}
                    className={cn(
                      "tutor-card cursor-pointer p-4 transition",
                      active ? "border-[#123b6d] ring-1 ring-[#123b6d]" : "hover:border-sky-200"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#eef3f9] px-2.5 py-0.5 text-[11px] font-bold text-[#123b6d]">
                        Mã đề {ex.variantCode}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {EXAM_TYPE_LABELS[ex.examType]?.label ?? ex.examType}
                      </span>
                    </div>
                    <p className="mt-2 text-[14.5px] font-bold text-slate-900">{ex.title}</p>
                    <div className="mt-2 flex items-center gap-3 text-[12px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {ex.durationMinutes} phút
                      </span>
                      <span>•</span>
                      <span>{ex.questions.length} câu</span>
                      <span>•</span>
                      <span>{ex.schoolYear}</span>
                    </div>
                  </div>
                );
              })
            )}
          </aside>

          <section className="xl:col-span-8">
            {selectedExam ? (
              <div className="tutor-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#123b6d] px-2.5 py-0.5 text-[11.5px] font-bold text-white">
                        MÃ ĐỀ {selectedExam.variantCode}
                      </span>
                      <span className="font-mono text-[12px] text-slate-400">
                        {selectedExam.code}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-[20px] font-bold text-slate-900">
                      {selectedExam.title}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      Thời gian: {selectedExam.durationMinutes} phút · Tổng điểm:{" "}
                      {selectedExam.totalPoints} · {selectedExam.questions.length} câu hỏi
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleAllAnswers}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50"
                      title="Mặc định ẩn toàn bộ để an toàn khi share màn hình cho học sinh"
                    >
                      {showAnswers ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span>{showAnswers ? "Ẩn tất cả đáp án" : "Hiện tất cả đáp án"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExam(selectedExam.id)}
                      className="rounded-xl border border-rose-200 p-1.5 text-rose-500 hover:bg-rose-50"
                      title="Xóa đề"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Xuất Word Đề / Đáp án / Hướng dẫn chấm */}
                <div className="my-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#eef3f9] p-3">
                  <span className="mr-1 text-[12px] font-bold text-[#123b6d]">
                    Xuất file Word (.docx):
                  </span>
                  <button
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExportExamWord(selectedExam.id, "PAPER_ONLY")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#123b6d] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>{exporting === "PAPER_ONLY" ? "Đang xuất..." : "Đề thi chuẩn in"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExportExamWord(selectedExam.id, "ANSWER_KEY")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold text-[#123b6d] shadow-2xs hover:bg-slate-50 disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Bảng đáp án riêng</span>
                  </button>
                  <button
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExportExamWord(selectedExam.id, "DETAILED_SOLUTIONS")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Hướng dẫn chấm chi tiết</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {(() => {
                    const partKeysPresent = new Set(
                      selectedExam.questions.map((e) => getExamPartKey(e.question.questionType))
                    );
                    const hasMultipleParts = partKeysPresent.size > 1;
                    const partCounters: Record<ExamPartKey, number> = {
                      PHAN_I: 0,
                      PHAN_II: 0,
                      PHAN_III: 0,
                      PHAN_IV: 0,
                    };
                    let lastPartKey: ExamPartKey | null = null;

                    return selectedExam.questions.map((entry, idx) => {
                      const q = entry.question;
                      const partKey = getExamPartKey(q.questionType);
                      partCounters[partKey] += 1;
                      const showPartHeader = hasMultipleParts && partKey !== lastPartKey;
                      lastPartKey = partKey;

                      const displayNumber = hasMultipleParts ? partCounters[partKey] : idx + 1;
                      const partTotalPoints = hasMultipleParts
                        ? selectedExam.questions
                            .filter((e) => getExamPartKey(e.question.questionType) === partKey)
                            .reduce((sum, e) => sum + e.points, 0)
                        : 0;

                      const diff = DIFFICULTY_META[q.difficulty] ?? DIFFICULTY_META.THONG_HIEU;
                      const isSolOpen = showAnswers || !!openSolutionIds[entry.id];
                      const isKnowledgeOpen = !!openKnowledgeIds[entry.id];
                      const isSimilarOpen = !!openSimilarIds[entry.id];
                      const isDungSai = q.questionType === "DUNG_SAI";

                      const appliedFormulas = safeJsonParse<string[]>(q.appliedFormulas ?? "[]", []);
                      const mtFormulas = safeJsonParse<string[]>(q.mathType?.formulas ?? "[]", []);
                      const combinedFormulas = Array.from(
                        new Set([...appliedFormulas, ...mtFormulas].filter(Boolean))
                      );
                      const similarList = q.similarQuestions ?? [];

                      return (
                        <React.Fragment key={entry.id}>
                          {showPartHeader && (
                            <div className="mt-2 rounded-xl border border-[#123b6d]/15 bg-[#eef3f9]/80 px-4 py-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-[13.5px] font-bold text-[#123b6d]">
                                  {EXAM_PART_META[partKey].heading}
                                </h3>
                                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-[#123b6d]">
                                  {Number(partTotalPoints.toFixed(2))} điểm
                                </span>
                              </div>
                              <p className="mt-0.5 text-[12px] text-slate-600">
                                {EXAM_PART_META[partKey].subtitle}
                              </p>
                            </div>
                          )}

                          <div className="rounded-xl border border-slate-200/80 bg-[#f7f9fc] p-4 text-[14px]">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-[#123b6d]">
                                  Câu {displayNumber} ({entry.points}đ)
                                </span>
                                <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 border border-slate-200/70">
                                  Chương {q.lesson.chapter.romanNumber} • {q.lesson.lessonNumber}
                                </span>
                              </div>
                              <span
                                className={cn(
                                  "rounded-full border px-2 py-0.5 text-[10.5px] font-semibold",
                                  diff.badgeClass
                                )}
                              >
                                {diff.label}
                              </span>
                            </div>

                            {/* Nội dung đề bài */}
                            <div className="leading-relaxed text-slate-800">
                              <MathText text={q.content} />
                            </div>

                            {/* Hình minh họa (nếu có) */}
                            {q.imageUrl && (
                              <div className="my-3 flex justify-center">
                                <ZoomableImage
                                  src={q.imageUrl}
                                  alt={`Hình minh họa Câu ${displayNumber}`}
                                  className="max-h-60 max-w-full rounded-xl border border-slate-200 bg-white p-2 shadow-2xs"
                                />
                              </div>
                            )}

                            {/* Phương án trả lời */}
                            {q.answers.length > 0 && (
                              <div
                                className={cn(
                                  "mt-2.5 grid gap-1.5",
                                  isDungSai ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                                )}
                              >
                                {q.answers.map((a) => (
                                  <div
                                    key={a.label}
                                    className={cn(
                                      "flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-[13.5px] transition",
                                      isSolOpen && a.isCorrect
                                        ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
                                        : "border-slate-200/70 bg-white text-slate-800"
                                    )}
                                  >
                                    <div>
                                      <strong className="mr-1">
                                        {isDungSai ? `${a.label})` : `${a.label}.`}
                                      </strong>
                                      <MathText text={a.content} />
                                    </div>
                                    {isSolOpen && isDungSai && (
                                      <span
                                        className={cn(
                                          "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold",
                                          a.isCorrect
                                            ? "bg-emerald-600 text-white"
                                            : "bg-rose-100 text-rose-700"
                                        )}
                                      >
                                        {a.isCorrect ? "Đúng" : "Sai"}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Thanh nút nhấn để mở từng phần (an toàn khi share màn hình cho học sinh) */}
                            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5">
                              <button
                                type="button"
                                onClick={() => toggleMapKey(setOpenSolutionIds, entry.id)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition",
                                  isSolOpen
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                                )}
                              >
                                {isSolOpen ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                                <span>{isSolOpen ? "Ẩn lời giải" : "Xem đáp án & lời giải"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleMapKey(setOpenKnowledgeIds, entry.id)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition",
                                  isKnowledgeOpen
                                    ? "border-sky-300 bg-sky-50 text-[#123b6d]"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-[#123b6d]"
                                )}
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                                <span>Kiến thức liên quan</span>
                                {isKnowledgeOpen ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleMapKey(setOpenSimilarIds, entry.id)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition",
                                  isSimilarOpen
                                    ? "border-violet-300 bg-violet-50 text-violet-800"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700"
                                )}
                              >
                                <Layers className="h-3.5 w-3.5" />
                                <span>Câu hỏi tương tự ({similarList.length})</span>
                                {isSimilarOpen ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>
                            </div>

                            {/* Panel 1: Đáp án & Lời giải chi tiết (chỉ mở khi nhấn) */}
                            {isSolOpen && (
                              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-[13px] leading-relaxed">
                                <p className="font-bold text-emerald-800">
                                  Đáp án: <MathText text={q.correctAnswer} />
                                </p>
                                {q.stepByStepSolution && (
                                  <div className="mt-1.5 text-slate-800">
                                    <MathText text={q.stepByStepSolution} />
                                  </div>
                                )}
                                {q.tutorNote && (
                                  <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-[12px] text-amber-800">
                                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                                    <div>
                                      <strong>Ghi chú gia sư: </strong>
                                      <MathText text={q.tutorNote} />
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Panel 2: Kiến thức liên quan & kiến thức tương tự (chỉ mở khi nhấn) */}
                            {isKnowledgeOpen && (
                              <div className="mt-3 space-y-2.5 rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 text-[13px]">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <p className="text-[11.5px] font-bold uppercase tracking-wide text-sky-700">
                                      Bài học &amp; Dạng toán liên quan
                                    </p>
                                    <p className="font-semibold text-[#123b6d]">
                                      Chương {q.lesson.chapter.romanNumber}: {q.lesson.chapter.title} —{" "}
                                      {q.lesson.lessonNumber}: {q.lesson.title}
                                    </p>
                                  </div>
                                  {q.lesson.id && (
                                    <Link
                                      href={`/kho-kien-thuc?lessonId=${q.lesson.id}`}
                                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#123b6d] shadow-2xs hover:bg-[#eef3f9]"
                                    >
                                      <span>Mở kho kiến thức</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </Link>
                                  )}
                                </div>

                                {q.mathType && (
                                  <div className="rounded-lg bg-white/90 p-2.5 text-[12.5px] text-slate-700 space-y-1">
                                    <p className="font-bold text-[#123b6d]">
                                      Dạng toán: {q.mathType.name}
                                    </p>
                                    {q.mathType.recognitionSigns && (
                                      <p>
                                        <strong className="text-slate-900">Dấu hiệu nhận biết: </strong>
                                        <MathText text={q.mathType.recognitionSigns} />
                                      </p>
                                    )}
                                    {(q.solvingMethod || q.mathType.method) && (
                                      <p>
                                        <strong className="text-slate-900">Phương pháp giải: </strong>
                                        <MathText text={q.solvingMethod || q.mathType.method} />
                                      </p>
                                    )}
                                    {q.mathType.tips && (
                                      <p>
                                        <strong className="text-slate-900">Mẹo giải nhanh: </strong>
                                        <MathText text={q.mathType.tips} />
                                      </p>
                                    )}
                                    {q.mathType.commonMistakes && (
                                      <p className="text-rose-700">
                                        <strong>Lỗi sai thường gặp: </strong>
                                        <MathText text={q.mathType.commonMistakes} />
                                      </p>
                                    )}
                                  </div>
                                )}

                                {!q.mathType && q.solvingMethod && (
                                  <div className="rounded-lg bg-white/90 p-2.5 text-[12.5px] text-slate-700">
                                    <strong className="text-slate-900">Phương pháp giải: </strong>
                                    <MathText text={q.solvingMethod} />
                                  </div>
                                )}

                                {combinedFormulas.length > 0 && (
                                  <div>
                                    <p className="mb-1 text-[12px] font-bold text-[#123b6d]">
                                      Công thức cần nhớ:
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {combinedFormulas.map((f, fIdx) => (
                                        <div
                                          key={fIdx}
                                          className="rounded-lg border border-sky-200/80 bg-white px-2.5 py-1 text-[12.5px] text-slate-800"
                                        >
                                          {f.includes("$") ? (
                                            <MathText text={f} />
                                          ) : (
                                            <MathFormula latex={f} />
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Panel 3: Câu hỏi tương tự để luyện tập thêm (mỗi câu cũng ẩn đáp án mặc định) */}
                            {isSimilarOpen && (
                              <div className="mt-3 space-y-2.5 rounded-xl border border-violet-200 bg-violet-50/50 p-3.5 text-[13px]">
                                <div className="flex items-center justify-between">
                                  <p className="text-[12px] font-bold uppercase tracking-wide text-violet-800">
                                    Câu hỏi tương tự cùng dạng ({similarList.length} câu)
                                  </p>
                                  <span className="text-[11px] text-violet-600">
                                    Đáp án mỗi câu được ẩn riêng để cho học sinh làm thử
                                  </span>
                                </div>

                                {similarList.length === 0 ? (
                                  <p className="text-[12.5px] text-slate-500">
                                    Chưa có câu hỏi tương tự khác trong ngân hàng cho dạng toán này.
                                  </p>
                                ) : (
                                  <div className="space-y-2.5">
                                    {similarList.map((sq, sIdx) => {
                                      const sqKey = `${entry.id}__${sq.id}`;
                                      const sqSolOpen = !!openSimilarSolIds[sqKey];
                                      const sqDiff =
                                        DIFFICULTY_META[sq.difficulty] ?? DIFFICULTY_META.THONG_HIEU;
                                      const sqDungSai = sq.questionType === "DUNG_SAI";
                                      return (
                                        <div
                                          key={sq.id}
                                          className="rounded-lg border border-violet-200/70 bg-white p-3"
                                        >
                                          <div className="mb-1 flex items-center justify-between gap-2">
                                            <span className="text-[12px] font-bold text-violet-800">
                                              Bài tương tự {sIdx + 1}
                                            </span>
                                            <span
                                              className={cn(
                                                "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                                                sqDiff.badgeClass
                                              )}
                                            >
                                              {sqDiff.label}
                                            </span>
                                          </div>
                                          <div className="text-[13px] leading-relaxed text-slate-800">
                                            <MathText text={sq.content} />
                                          </div>
                                          {sq.imageUrl && (
                                            <div className="my-2 flex justify-center">
                                              <ZoomableImage
                                                src={sq.imageUrl}
                                                alt={`Hình minh họa Bài tương tự ${sIdx + 1}`}
                                                className="max-h-52 max-w-full rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs"
                                              />
                                            </div>
                                          )}
                                          {sq.answers.length > 0 && (
                                            <div
                                              className={cn(
                                                "mt-2 grid gap-1",
                                                sqDungSai ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                                              )}
                                            >
                                              {sq.answers.map((a) => (
                                                <div
                                                  key={a.label}
                                                  className={cn(
                                                    "rounded-md border px-2.5 py-1 text-[12.5px]",
                                                    sqSolOpen && a.isCorrect
                                                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                                      : "border-slate-100 bg-slate-50/70 text-slate-700"
                                                  )}
                                                >
                                                  <strong>
                                                    {sqDungSai ? `${a.label})` : `${a.label}.`}{" "}
                                                  </strong>
                                                  <MathText text={a.content} />
                                                </div>
                                              ))}
                                            </div>
                                          )}

                                          <div className="mt-2">
                                            <button
                                              type="button"
                                              onClick={() => toggleMapKey(setOpenSimilarSolIds, sqKey)}
                                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11.5px] font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                                            >
                                              {sqSolOpen ? (
                                                <EyeOff className="h-3 w-3" />
                                              ) : (
                                                <Eye className="h-3 w-3" />
                                              )}
                                              <span>
                                                {sqSolOpen ? "Ẩn đáp án" : "Xem đáp án & lời giải"}
                                              </span>
                                            </button>
                                          </div>

                                          {sqSolOpen && (
                                            <div className="mt-2 rounded-lg bg-emerald-50/80 p-2.5 text-[12.5px]">
                                              <p className="font-bold text-emerald-800">
                                                Đáp án: <MathText text={sq.correctAnswer} />
                                              </p>
                                              {sq.stepByStepSolution && (
                                                <div className="mt-1 text-slate-700">
                                                  <MathText text={sq.stepByStepSolution} />
                                                </div>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    });
                  })()}
                </div>
              </div>
            ) : (
              <div className="tutor-card p-10 text-center text-sm text-slate-500">
                Chọn một đề thi bên trái để xem nội dung hoặc xuất file Word.
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: TRÌNH TẠO ĐỀ TỰ ĐỘNG THEO MA TRẬN & TRỘN MÃ ĐỀ */}
      {activeTab === "generator" && (
        <form onSubmit={handleGenerate} className="tutor-card max-w-4xl space-y-5 p-6">
          <div className="flex items-center gap-2 text-[#123b6d]">
            <Shuffle className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[18px] font-bold">Trình tạo đề thi tự động theo ma trận</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Tên đề kiểm tra *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px] outline-none focus:border-[#38a3e8]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Loại kỳ kiểm tra
              </label>
              <select
                value={examType}
                onChange={(e) => {
                  const next = e.target.value;
                  setExamType(next);
                  const preset = EXAM_TYPE_LABELS[next];
                  if (preset) setDurationMinutes(preset.defaultMinutes);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Học kỳ
              </label>
              <select
                value={semesterId}
                onChange={(e) => {
                  setSemesterId(e.target.value);
                  setSelectedChapters([]);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                <option value="">Cả năm (HK1 + HK2)</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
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
                min={10}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Số mã đề cần trộn
              </label>
              <input
                type="number"
                min={1}
                max={4}
                value={variantCount}
                onChange={(e) => setVariantCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Mã đề bắt đầu
              </label>
              <input
                type="number"
                min={100}
                max={990}
                value={baseVariantCode}
                onChange={(e) => setBaseVariantCode(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
              />
            </div>
          </div>

          {/* Chọn chương */}
          <div>
            <p className="mb-2 text-[12px] font-semibold text-slate-600">
              Phạm vi chương (bỏ trống để lấy toàn bộ học kỳ đã chọn):
            </p>
            <div className="flex flex-wrap gap-2">
              {chapters
                .filter((c) => !semesterId || c.semesterId === semesterId)
                .map((ch) => {
                  const picked = selectedChapters.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() =>
                        setSelectedChapters((prev) =>
                          picked ? prev.filter((x) => x !== ch.id) : [...prev, ch.id]
                        )
                      }
                      className={cn(
                        "rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold transition",
                        picked
                          ? "border-[#123b6d] bg-[#123b6d] text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      Ch.{ch.romanNumber}: {ch.title}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Ma trận 4 mức độ */}
          <div className="rounded-xl bg-[#f7f9fc] p-4">
            <p className="mb-3 text-[13px] font-bold text-[#123b6d]">
              Ma trận số câu theo 4 mức độ (Tổng: {nbCount + thCount + vdCount + vdcCount} câu):
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Nhận biết", val: nbCount, set: setNbCount, cls: "text-emerald-700" },
                { label: "Thông hiểu", val: thCount, set: setThCount, cls: "text-sky-700" },
                { label: "Vận dụng", val: vdCount, set: setVdCount, cls: "text-amber-700" },
                { label: "Vận dụng cao", val: vdcCount, set: setVdcCount, cls: "text-rose-700" },
              ].map((m, idx) => (
                <div key={idx} className="rounded-xl bg-white p-3">
                  <p className={`text-[12px] font-bold ${m.cls}`}>{m.label}</p>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={m.val}
                    onChange={(e) => m.set(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-[15px] font-bold text-slate-900"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Tùy chọn trộn & lưu mẫu */}
          <div className="flex flex-wrap items-center gap-5 text-[13px] font-medium text-slate-700">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
              />
              <span>Trộn thứ tự câu hỏi giữa các mã đề</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={shuffleAnswers}
                onChange={(e) => setShuffleAnswers(e.target.checked)}
              />
              <span>Trộn thứ tự đáp án trắc nghiệm</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#123b6d]">
              <input
                type="checkbox"
                checked={saveAsTemplate}
                onChange={(e) => setSaveAsTemplate(e.target.checked)}
              />
              <span>Lưu làm mẫu ma trận đề thi</span>
            </label>
          </div>

          {saveAsTemplate && (
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Tên mẫu ma trận (VD: Ma trận chuẩn Giữa HK1 Toán 11)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          )}

          {genError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-[13px] text-rose-600">
              {genError}
            </p>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={generating}
              className="rounded-xl bg-[#123b6d] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
            >
              {generating
                ? "Đang sinh đề thi..."
                : `Sinh ${variantCount} mã đề kiểm tra ngay`}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: MẪU MA TRẬN ĐÃ LƯU */}
      {activeTab === "templates" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {templates.length === 0 ? (
            <div className="tutor-card col-span-2 p-8 text-center text-sm text-slate-500">
              Chưa có mẫu ma trận nào được lưu. Khi tạo đề ở tab Trình tạo đề, hãy tick{" "}
              <strong>Lưu làm mẫu ma trận đề thi</strong>.
            </div>
          ) : (
            templates.map((tpl) => (
              <div key={tpl.id} className="tutor-card flex flex-col justify-between p-5">
                <div>
                  <span className="rounded-full bg-[#eef3f9] px-2.5 py-0.5 text-[11px] font-bold text-[#123b6d]">
                    {EXAM_TYPE_LABELS[tpl.examType]?.label ?? tpl.examType}
                  </span>
                  <h3 className="mt-2 text-[16px] font-bold text-slate-900">{tpl.name}</h3>
                  <p className="mt-1 text-[13px] text-slate-500">{tpl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="mt-4 w-fit rounded-xl bg-[#123b6d] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
                >
                  Áp dụng mẫu này
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
