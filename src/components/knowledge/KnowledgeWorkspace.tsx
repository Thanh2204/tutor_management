"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Layers,
  FileDown,
  Presentation,
  Plus,
  Pencil,
  Trash2,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Printer,
  FileText,
  FileSpreadsheet,
  X,
  CheckCircle2,
} from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import { MindmapCard } from "./MindmapCard";
import { PresentationModal, type SlideData } from "./PresentationModal";
import { cn, safeJsonParse } from "@/lib/utils";
import {
  EXPORT_SCOPE_LABELS,
  EXPORT_TEMPLATE_THEMES,
  type ExportScope,
  type ExportTemplate,
} from "@/lib/export-helpers";

export interface LessonNavSummary {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  chapterRoman: string;
  chapterTitle: string;
  semesterName: string;
  knowledgeCount: number;
  mathTypeCount: number;
  questionCount: number;
}

export interface FullLessonWorkspace {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  summary: string;
  objectives: string;
  keyKnowledge: string;
  importantFormulas: string;
  commonMistakes: string;
  tutorNotes: string;
  chapter: {
    romanNumber: string;
    title: string;
    semester: { name: string; volumeName: string };
  };
  knowledgeContents: Array<{
    id: string;
    sectionType: string;
    title: string;
    content: string;
    tutorNote: string;
    orderIndex: number;
  }>;
  mathTypes: Array<{
    id: string;
    code: string;
    name: string;
    recognitionSigns: string;
    method: string;
    formulas: string;
    solvingSteps: string;
    basicExample: string;
    appliedExample: string;
    advancedExample: string;
    questions: Array<{
      id: string;
      code: string;
      content: string;
      correctAnswer: string;
      stepByStepSolution: string;
      answers: Array<{ label: string; content: string; isCorrect: boolean }>;
    }>;
  }>;
  questions: Array<{
    id: string;
    code: string;
    content: string;
    correctAnswer: string;
    stepByStepSolution: string;
    answers: Array<{ label: string; content: string; isCorrect: boolean }>;
  }>;
  teachingMaterials: Array<{
    id: string;
    title: string;
    format: string;
    templateName: string;
    scope: string;
    createdAt: string;
  }>;
}

const SECTION_TYPE_META: Record<string, { label: string; badge: string }> = {
  THEORY: { label: "Lý thuyết trọng tâm", badge: "bg-blue-50 text-[#123b6d]" },
  FORMULA_TABLE: { label: "Bảng công thức", badge: "bg-sky-50 text-sky-700" },
  MINDMAP: { label: "Sơ đồ tư duy", badge: "bg-indigo-50 text-indigo-700" },
  EXAMPLE: { label: "Ví dụ minh họa", badge: "bg-purple-50 text-purple-700" },
  TIPS: { label: "Lưu ý & Mẹo giải nhanh", badge: "bg-amber-50 text-amber-800" },
  DISTINCTION: { label: "Phân biệt dạng dễ nhầm", badge: "bg-rose-50 text-rose-700" },
  VISUAL: { label: "Hình minh họa / Đồ thị", badge: "bg-emerald-50 text-emerald-700" },
};

interface KnowledgeWorkspaceProps {
  lessonList: LessonNavSummary[];
  initialLesson: FullLessonWorkspace | null;
}

export function KnowledgeWorkspace({
  lessonList,
  initialLesson,
}: KnowledgeWorkspaceProps) {
  const [lessonsNav, setLessonsNav] = useState(lessonList);
  const [navSearch, setNavSearch] = useState("");
  const [lesson, setLesson] = useState<FullLessonWorkspace | null>(initialLesson);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [activeTab, setActiveTab] = useState<"theory" | "mathTypes" | "export">("theory");

  // Modals & UI states
  const [presentOpen, setPresentOpen] = useState(false);
  const [expandedMt, setExpandedMt] = useState<Record<string, boolean>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState("");

  // Knowledge Content Modal
  const [kcModalOpen, setKcModalOpen] = useState(false);
  const [editingKcId, setEditingKcId] = useState<string | null>(null);
  const [kcType, setKcType] = useState("THEORY");
  const [kcTitle, setKcTitle] = useState("");
  const [kcContent, setKcContent] = useState("");
  const [kcNote, setKcNote] = useState("");
  const [savingKc, setSavingKc] = useState(false);

  // MathType Modal
  const [mtModalOpen, setMtModalOpen] = useState(false);
  const [editingMtId, setEditingMtId] = useState<string | null>(null);
  const [mtName, setMtName] = useState("");
  const [mtSigns, setMtSigns] = useState("");
  const [mtMethod, setMtMethod] = useState("");
  const [mtFormulas, setMtFormulas] = useState("");
  const [mtSteps, setMtSteps] = useState("");
  const [mtBasicProb, setMtBasicProb] = useState("");
  const [mtBasicSol, setMtBasicSol] = useState("");
  const [mtAppProb, setMtAppProb] = useState("");
  const [mtAppSol, setMtAppSol] = useState("");
  const [mtAdvProb, setMtAdvProb] = useState("");
  const [mtAdvSol, setMtAdvSol] = useState("");
  const [savingMt, setSavingMt] = useState(false);

  // Export state
  const [exportScope, setExportScope] = useState<ExportScope>("FULL_LESSON");
  const [exportTemplate, setExportTemplate] = useState<ExportTemplate>("NAVY_SGK");
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const selectLesson = async (id: string) => {
    if (lesson?.id === id) return;
    setLoadingLesson(true);
    try {
      const res = await fetch(`/api/knowledge?lessonId=${id}`);
      if (res.ok) {
        const data = await res.json();
        setLesson(data);
      }
    } finally {
      setLoadingLesson(false);
    }
  };

  const filteredNav = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return lessonsNav;
    return lessonsNav.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.lessonNumber.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.chapterTitle.toLowerCase().includes(q)
    );
  }, [lessonsNav, navSearch]);

  // Parsed lesson arrays
  const parsedObjectives = useMemo(
    () => safeJsonParse<string[]>(lesson?.objectives, []),
    [lesson?.objectives]
  );
  const parsedKeyKnowledge = useMemo(
    () => safeJsonParse<string[]>(lesson?.keyKnowledge, []),
    [lesson?.keyKnowledge]
  );
  const parsedFormulas = useMemo(
    () =>
      safeJsonParse<Array<{ name: string; latex: string; note?: string }>>(
        lesson?.importantFormulas,
        []
      ),
    [lesson?.importantFormulas]
  );
  const parsedMistakes = useMemo(
    () =>
      safeJsonParse<Array<{ mistake: string; correction: string }>>(
        lesson?.commonMistakes,
        []
      ),
    [lesson?.commonMistakes]
  );

  // Build interactive Slide deck for Presentation Mode
  const presentationSlides = useMemo<SlideData[]>(() => {
    if (!lesson) return [];
    const slides: SlideData[] = [
      {
        isCover: true,
        tag: `${lesson.chapter.semester.name} • Chương ${lesson.chapter.romanNumber}: ${lesson.chapter.title}`,
        title: `${lesson.lessonNumber}. ${lesson.title}`,
        subtitle: lesson.summary || "SGK Toán 11 — Kết nối tri thức với cuộc sống",
      },
    ];
    if (parsedObjectives.length > 0 || parsedKeyKnowledge.length > 0) {
      slides.push({
        tag: "TỔNG QUAN",
        title: "Mục tiêu & Kiến thức trọng tâm",
        bullets: [...parsedObjectives, ...parsedKeyKnowledge],
      });
    }
    if (parsedFormulas.length > 0) {
      slides.push({
        tag: "CÔNG THỨC TRỌNG TÂM",
        title: "Các công thức cần ghi nhớ",
        formulas: parsedFormulas,
      });
    }
    for (const kc of lesson.knowledgeContents) {
      slides.push({
        tag: SECTION_TYPE_META[kc.sectionType]?.label ?? "LÝ THUYẾT",
        title: kc.title,
        body: kc.content,
      });
    }
    lesson.mathTypes.forEach((mt, idx) => {
      const steps = safeJsonParse<string[]>(mt.solvingSteps, []);
      const basic = safeJsonParse<{ problem: string; solution: string }>(mt.basicExample, {
        problem: "",
        solution: "",
      });
      slides.push({
        tag: `DẠNG TOÁN ${idx + 1}`,
        title: mt.name,
        body: [
          mt.recognitionSigns ? `Dấu hiệu nhận biết: ${mt.recognitionSigns}` : "",
          mt.method ? `Phương pháp giải: ${mt.method}` : "",
          basic.problem ? `\nVí dụ minh họa: ${basic.problem}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
        bullets: steps,
      });
    });
    return slides;
  }, [lesson, parsedObjectives, parsedKeyKnowledge, parsedFormulas]);

  // Knowledge Content CRUD
  const openAddKc = () => {
    setEditingKcId(null);
    setKcType("THEORY");
    setKcTitle("");
    setKcContent("");
    setKcNote("");
    setKcModalOpen(true);
  };

  const openEditKc = (kc: FullLessonWorkspace["knowledgeContents"][number]) => {
    setEditingKcId(kc.id);
    setKcType(kc.sectionType);
    setKcTitle(kc.title);
    setKcContent(kc.content);
    setKcNote(kc.tutorNote);
    setKcModalOpen(true);
  };

  const handleSaveKc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson || !kcTitle.trim() || !kcContent.trim()) return;
    setSavingKc(true);
    try {
      const url = editingKcId ? `/api/knowledge/${editingKcId}` : "/api/knowledge";
      const method = editingKcId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          sectionType: kcType,
          title: kcTitle.trim(),
          content: kcContent.trim(),
          tutorNote: kcNote.trim(),
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        setLesson((prev) => {
          if (!prev) return prev;
          const list = editingKcId
            ? prev.knowledgeContents.map((item) => (item.id === editingKcId ? saved : item))
            : [...prev.knowledgeContents, saved];
          return { ...prev, knowledgeContents: list };
        });
        if (!editingKcId) {
          setLessonsNav((prev) =>
            prev.map((n) =>
              n.id === lesson.id ? { ...n, knowledgeCount: n.knowledgeCount + 1 } : n
            )
          );
        }
        setKcModalOpen(false);
        notify(editingKcId ? "Đã cập nhật mục kiến thức." : "Đã thêm mục kiến thức mới.");
      }
    } finally {
      setSavingKc(false);
    }
  };

  const handleDeleteKc = async (id: string) => {
    if (!lesson || !confirm("Xóa mục kiến thức này?")) return;
    const res = await fetch(`/api/knowledge/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLesson((prev) =>
        prev
          ? { ...prev, knowledgeContents: prev.knowledgeContents.filter((k) => k.id !== id) }
          : prev
      );
      setLessonsNav((prev) =>
        prev.map((n) =>
          n.id === lesson.id
            ? { ...n, knowledgeCount: Math.max(0, n.knowledgeCount - 1) }
            : n
        )
      );
      notify("Đã xóa mục kiến thức.");
    }
  };

  // MathType CRUD
  const openAddMt = () => {
    setEditingMtId(null);
    setMtName("");
    setMtSigns("");
    setMtMethod("");
    setMtFormulas("");
    setMtSteps("");
    setMtBasicProb("");
    setMtBasicSol("");
    setMtAppProb("");
    setMtAppSol("");
    setMtAdvProb("");
    setMtAdvSol("");
    setMtModalOpen(true);
  };

  const openEditMt = (mt: FullLessonWorkspace["mathTypes"][number]) => {
    setEditingMtId(mt.id);
    setMtName(mt.name);
    setMtSigns(mt.recognitionSigns);
    setMtMethod(mt.method);
    setMtFormulas(safeJsonParse<string[]>(mt.formulas, []).join("\n"));
    setMtSteps(safeJsonParse<string[]>(mt.solvingSteps, []).join("\n"));
    const b = safeJsonParse<{ problem: string; solution: string }>(mt.basicExample, {
      problem: "",
      solution: "",
    });
    const ap = safeJsonParse<{ problem: string; solution: string }>(mt.appliedExample, {
      problem: "",
      solution: "",
    });
    const ad = safeJsonParse<{ problem: string; solution: string }>(mt.advancedExample, {
      problem: "",
      solution: "",
    });
    setMtBasicProb(b.problem);
    setMtBasicSol(b.solution);
    setMtAppProb(ap.problem);
    setMtAppSol(ap.solution);
    setMtAdvProb(ad.problem);
    setMtAdvSol(ad.solution);
    setMtModalOpen(true);
  };

  const handleSaveMt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson || !mtName.trim()) return;
    setSavingMt(true);
    try {
      const url = editingMtId ? `/api/math-types/${editingMtId}` : "/api/math-types";
      const method = editingMtId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          name: mtName.trim(),
          recognitionSigns: mtSigns.trim(),
          method: mtMethod.trim(),
          formulas: mtFormulas
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          solvingSteps: mtSteps
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          basicExample: { problem: mtBasicProb.trim(), solution: mtBasicSol.trim() },
          appliedExample: { problem: mtAppProb.trim(), solution: mtAppSol.trim() },
          advancedExample: { problem: mtAdvProb.trim(), solution: mtAdvSol.trim() },
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        setLesson((prev) => {
          if (!prev) return prev;
          const list = editingMtId
            ? prev.mathTypes.map((item) => (item.id === editingMtId ? saved : item))
            : [...prev.mathTypes, saved];
          return { ...prev, mathTypes: list };
        });
        if (!editingMtId) {
          setLessonsNav((prev) =>
            prev.map((n) =>
              n.id === lesson.id ? { ...n, mathTypeCount: n.mathTypeCount + 1 } : n
            )
          );
        }
        setMtModalOpen(false);
        notify(editingMtId ? "Đã cập nhật dạng toán." : "Đã thêm dạng toán mới.");
      }
    } finally {
      setSavingMt(false);
    }
  };

  const handleDeleteMt = async (id: string) => {
    if (!lesson || !confirm("Xóa dạng toán này?")) return;
    const res = await fetch(`/api/math-types/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLesson((prev) =>
        prev ? { ...prev, mathTypes: prev.mathTypes.filter((m) => m.id !== id) } : prev
      );
      setLessonsNav((prev) =>
        prev.map((n) =>
          n.id === lesson.id
            ? { ...n, mathTypeCount: Math.max(0, n.mathTypeCount - 1) }
            : n
        )
      );
      notify("Đã xóa dạng toán.");
    }
  };

  // Export DOCX or PPTX
  const handleDownloadOffice = async (format: "docx" | "pptx") => {
    if (!lesson) return;
    setExportingFormat(format);
    try {
      const res = await fetch(`/api/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          scope: exportScope,
          template: exportTemplate,
        }),
      });
      if (!res.ok) {
        notify("Xuất file thất bại. Vui lòng thử lại.");
        return;
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="([^"]+)"/.exec(disposition);
      const filename = match?.[1] ?? `${lesson.code}.${format}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      // Refresh teaching materials list
      const refreshed = await fetch(`/api/knowledge?lessonId=${lesson.id}`);
      if (refreshed.ok) {
        setLesson(await refreshed.json());
      }
      notify(`Đã tạo và tải xuống file ${filename}`);
    } finally {
      setExportingFormat(null);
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
            <span className="font-medium text-slate-700">Kho kiến thức & bài giảng</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Kho kiến thức & bài giảng
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Soạn lý thuyết KaTeX, sơ đồ tư duy, hệ thống 10 mục dạng toán, trình chiếu và xuất
            DOCX / PDF / PPTX.
          </p>
        </div>

        {lesson && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPresentOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-[#123b6d] shadow-2xs transition hover:bg-slate-50"
            >
              <Presentation className="h-4 w-4 text-[#38a3e8]" />
              <span>Trình chiếu</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("export")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#0e2f58]"
            >
              <FileDown className="h-4 w-4" />
              <span>Xuất tài liệu</span>
            </button>
          </div>
        )}
      </header>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Lesson Selector */}
        <aside className="tutor-card flex max-h-[78vh] flex-col overflow-hidden xl:col-span-4">
          <div className="border-b border-slate-100 p-4">
            <p className="mb-2.5 text-[13px] font-bold text-[#123b6d]">
              Chọn bài học Toán 11 ({lessonsNav.length} mục)
            </p>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Lọc bài học, chương..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] pr-3 pl-9 text-[13px] outline-none focus:border-[#38a3e8] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto p-2">
            {filteredNav.map((item) => {
              const active = lesson?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectLesson(item.id)}
                  className={cn(
                    "flex w-full flex-col rounded-xl px-3.5 py-3 text-left transition",
                    active ? "bg-[#123b6d] text-white" : "hover:bg-[#eef3f9]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        active ? "text-sky-200" : "text-slate-400"
                      )}
                    >
                      {item.semesterName} · Chương {item.chapterRoman}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        active ? "text-white/75" : "text-slate-400"
                      )}
                    >
                      {item.code}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "mt-0.5 text-[13.5px] font-semibold",
                      active ? "text-white" : "text-slate-800"
                    )}
                  >
                    {item.lessonNumber}. {item.title}
                  </p>
                  <div
                    className={cn(
                      "mt-1.5 flex items-center gap-3 text-[11px]",
                      active ? "text-sky-100" : "text-slate-500"
                    )}
                  >
                    <span>{item.knowledgeCount} lý thuyết</span>
                    <span>•</span>
                    <span>{item.mathTypeCount} dạng toán</span>
                    <span>•</span>
                    <span>{item.questionCount} câu hỏi</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Lesson Builder */}
        <section className="space-y-5 xl:col-span-8">
          {!lesson || loadingLesson ? (
            <div className="tutor-card p-12 text-center text-sm text-slate-500">
              {loadingLesson ? "Đang tải dữ liệu bài học..." : "Chọn một bài học bên trái để bắt đầu."}
            </div>
          ) : (
            <>
              {/* Lesson banner + Tabs */}
              <div className="tutor-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded-md bg-[#eef3f9] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#123b6d]">
                      {lesson.code}
                    </span>
                    <h2 className="mt-1.5 text-[21px] font-bold text-slate-900">
                      {lesson.lessonNumber}. {lesson.title}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      {lesson.chapter.semester.name} ({lesson.chapter.semester.volumeName}) · Chương{" "}
                      {lesson.chapter.romanNumber}: {lesson.chapter.title}
                    </p>
                  </div>
                  <Link
                    href={`/chuong-trinh/${lesson.id}`}
                    className="text-[12px] font-semibold text-[#0284c7] hover:underline"
                  >
                    Mở trang Tổng quan bài →
                  </Link>
                </div>

                {/* 3 Tabs */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {[
                    {
                      id: "theory" as const,
                      label: `Lý thuyết & Sơ đồ (${lesson.knowledgeContents.length})`,
                      icon: BookOpen,
                    },
                    {
                      id: "mathTypes" as const,
                      label: `Hệ thống dạng toán (${lesson.mathTypes.length})`,
                      icon: Layers,
                    },
                    {
                      id: "export" as const,
                      label: "Trình tạo & Xuất tài liệu",
                      icon: FileDown,
                    },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition",
                          activeTab === tab.id
                            ? "bg-[#123b6d] text-white shadow-2xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 1: LÝ THUYẾT & SƠ ĐỒ TƯ DUY */}
              {activeTab === "theory" && (
                <div className="space-y-5">
                  <MindmapCard
                    lessonNumber={lesson.lessonNumber}
                    title={lesson.title}
                    keyKnowledge={parsedKeyKnowledge}
                    formulaNames={parsedFormulas.map((f) => f.name)}
                    mathTypeNames={lesson.mathTypes.map((m) => m.name)}
                    mistakeCount={parsedMistakes.length}
                  />

                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-bold text-slate-900">
                      Các phần lý thuyết, ví dụ & lưu ý giải nhanh
                    </h3>
                    <button
                      type="button"
                      onClick={openAddKc}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#123b6d] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Thêm mục kiến thức</span>
                    </button>
                  </div>

                  {lesson.knowledgeContents.length === 0 ? (
                    <div className="tutor-card p-8 text-center">
                      <p className="text-sm text-slate-500">
                        Chưa có khối lý thuyết chi tiết cho bài này. Bấm{" "}
                        <strong>Thêm mục kiến thức</strong> để soạn thảo với KaTeX.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {lesson.knowledgeContents.map((kc) => {
                        const meta =
                          SECTION_TYPE_META[kc.sectionType] ?? SECTION_TYPE_META.THEORY;
                        return (
                          <article key={kc.id} className="tutor-card p-5">
                            <div className="mb-3 flex items-start justify-between gap-3">
                              <div>
                                <span
                                  className={cn(
                                    "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                    meta.badge
                                  )}
                                >
                                  {meta.label}
                                </span>
                                <h4 className="mt-1.5 text-[16px] font-bold text-slate-900">
                                  {kc.title}
                                </h4>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditKc(kc)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#123b6d]"
                                  title="Chỉnh sửa"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteKc(kc.id)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                  title="Xóa"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <div className="text-[14px] leading-relaxed text-slate-700">
                              <MathText text={kc.content} />
                            </div>

                            {kc.tutorNote && (
                              <div className="mt-3 rounded-xl bg-[#f3e8ff]/60 px-3.5 py-2.5 text-[12.5px] text-purple-900">
                                <strong>Ghi chú gia sư:</strong> {kc.tutorNote}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: HỆ THỐNG DẠNG TOÁN (10 THÀNH PHẦN) */}
              {activeTab === "mathTypes" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-bold text-slate-900">
                      Hệ thống dạng toán ({lesson.mathTypes.length} dạng)
                    </h3>
                    <button
                      type="button"
                      onClick={openAddMt}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#123b6d] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Thêm dạng toán</span>
                    </button>
                  </div>

                  {lesson.mathTypes.length === 0 ? (
                    <div className="tutor-card p-8 text-center text-sm text-slate-500">
                      Chưa có dạng toán nào cho bài học này. Bấm{" "}
                      <strong>Thêm dạng toán</strong> để xây dựng khung 10 mục chuẩn.
                    </div>
                  ) : (
                    lesson.mathTypes.map((mt, idx) => {
                      const isOpen = expandedMt[mt.id] ?? idx === 0;
                      const formulas = safeJsonParse<string[]>(mt.formulas, []);
                      const steps = safeJsonParse<string[]>(mt.solvingSteps, []);
                      const basic = safeJsonParse<{ problem: string; solution: string }>(
                        mt.basicExample,
                        { problem: "", solution: "" }
                      );
                      const applied = safeJsonParse<{ problem: string; solution: string }>(
                        mt.appliedExample,
                        { problem: "", solution: "" }
                      );
                      const advanced = safeJsonParse<{ problem: string; solution: string }>(
                        mt.advancedExample,
                        { problem: "", solution: "" }
                      );

                      return (
                        <div key={mt.id} className="tutor-card overflow-hidden">
                          <div className="flex items-center justify-between gap-3 bg-[#eef3f9]/70 px-5 py-4">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedMt((prev) => ({ ...prev, [mt.id]: !isOpen }))
                              }
                              className="flex flex-1 items-center gap-3 text-left"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#123b6d] text-[13px] font-bold text-white">
                                D{idx + 1}
                              </span>
                              <div>
                                <p className="text-[15px] font-bold text-slate-900">{mt.name}</p>
                                <p className="text-[12px] text-slate-500">
                                  {mt.code} · {mt.questions.length} bài tập liên kết
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditMt(mt)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-[#123b6d]"
                                title="Chỉnh sửa dạng toán"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMt(mt.id)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                                title="Xóa dạng toán"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedMt((prev) => ({ ...prev, [mt.id]: !isOpen }))
                                }
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-white"
                              >
                                {isOpen ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="space-y-4 p-5 text-[14px]">
                              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="rounded-xl bg-[#f7f9fc] p-4">
                                  <p className="text-[12px] font-bold text-[#123b6d] uppercase">
                                    2. Dấu hiệu nhận biết
                                  </p>
                                  <p className="mt-1.5 text-slate-700">
                                    {mt.recognitionSigns ? (
                                      <MathText text={mt.recognitionSigns} />
                                    ) : (
                                      "Chưa cập nhật"
                                    )}
                                  </p>
                                </div>
                                <div className="rounded-xl bg-[#f7f9fc] p-4">
                                  <p className="text-[12px] font-bold text-[#123b6d] uppercase">
                                    3. Phương pháp giải
                                  </p>
                                  <p className="mt-1.5 text-slate-700">
                                    {mt.method ? (
                                      <MathText text={mt.method} />
                                    ) : (
                                      "Chưa cập nhật"
                                    )}
                                  </p>
                                </div>
                              </div>

                              {formulas.length > 0 && (
                                <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4">
                                  <p className="mb-2 text-[12px] font-bold text-[#0284c7] uppercase">
                                    4. Công thức cần nhớ
                                  </p>
                                  <div className="space-y-2 overflow-x-auto">
                                    {formulas.map((f, i) => (
                                      <MathFormula key={i} latex={f} displayMode />
                                    ))}
                                  </div>
                                </div>
                              )}

                              {steps.length > 0 && (
                                <div>
                                  <p className="mb-2 text-[12px] font-bold text-slate-600 uppercase">
                                    5. Các bước giải chi tiết
                                  </p>
                                  <ol className="space-y-1.5 text-slate-700">
                                    {steps.map((s, i) => (
                                      <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">
                                        <MathText text={s} />
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                              )}

                              {/* 6, 7, 8: Ví dụ Cơ bản / Vận dụng / Nâng cao */}
                              <div className="grid grid-cols-1 gap-3">
                                {[
                                  { key: "basic", label: "6. Ví dụ cơ bản", ex: basic, color: "border-emerald-200 bg-emerald-50/40" },
                                  { key: "applied", label: "7. Ví dụ vận dụng", ex: applied, color: "border-sky-200 bg-sky-50/40" },
                                  { key: "advanced", label: "8. Ví dụ nâng cao", ex: advanced, color: "border-purple-200 bg-purple-50/40" },
                                ]
                                  .filter((item) => item.ex.problem)
                                  .map((item) => {
                                    const solKey = `${mt.id}-${item.key}`;
                                    return (
                                      <div
                                        key={item.key}
                                        className={`rounded-xl border p-4 ${item.color}`}
                                      >
                                        <div className="flex items-center justify-between">
                                          <p className="text-[12px] font-bold uppercase text-slate-700">
                                            {item.label}
                                          </p>
                                          {item.ex.solution && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setShowSolution((p) => ({
                                                  ...p,
                                                  [solKey]: !p[solKey],
                                                }))
                                              }
                                              className="text-[12px] font-semibold text-[#123b6d] hover:underline"
                                            >
                                              {showSolution[solKey] ? "Ẩn lời giải" : "Xem lời giải"}
                                            </button>
                                          )}
                                        </div>
                                        <div className="mt-1.5 text-slate-800">
                                          <MathText text={item.ex.problem} />
                                        </div>
                                        {showSolution[solKey] && item.ex.solution && (
                                          <div className="mt-2.5 rounded-lg bg-white/90 p-3 text-[13px] text-slate-700">
                                            <strong className="text-emerald-700">Lời giải: </strong>
                                            <MathText text={item.ex.solution} />
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                              </div>

                              {/* 9 & 10: Bài tập luyện tập & Đáp án chi tiết */}
                              {mt.questions.length > 0 && (
                                <div className="border-t border-slate-100 pt-4">
                                  <p className="mb-2.5 text-[12px] font-bold text-[#123b6d] uppercase">
                                    9 & 10. Bài tập luyện tập & Lời giải chi tiết ({mt.questions.length} câu)
                                  </p>
                                  <div className="space-y-2.5">
                                    {mt.questions.map((q, qIdx) => {
                                      const qKey = `q-${q.id}`;
                                      return (
                                        <div
                                          key={q.id}
                                          className="rounded-xl border border-slate-200 p-3.5 text-[13.5px]"
                                        >
                                          <div className="flex items-start justify-between gap-2">
                                            <div className="text-slate-800">
                                              <span className="font-bold text-[#123b6d]">
                                                Câu {qIdx + 1}:{" "}
                                              </span>
                                              <MathText text={q.content} />
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setShowSolution((p) => ({
                                                  ...p,
                                                  [qKey]: !p[qKey],
                                                }))
                                              }
                                              className="shrink-0 text-[12px] font-semibold text-[#0284c7] hover:underline"
                                            >
                                              {showSolution[qKey] ? "Ẩn đáp án" : "Đáp án & giải"}
                                            </button>
                                          </div>
                                          {showSolution[qKey] && (
                                            <div className="mt-2.5 rounded-lg bg-emerald-50/70 p-3 text-[13px] text-slate-700">
                                              <p className="font-bold text-emerald-800">
                                                Đáp án: <MathText text={q.correctAnswer} />
                                              </p>
                                              <div className="mt-1">
                                                <MathText text={q.stepByStepSolution} />
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* TAB 3: TRÌNH TẠO & XUẤT TÀI LIỆU (DOCX / PDF / PPTX) */}
              {activeTab === "export" && (
                <div className="space-y-5">
                  <div className="tutor-card space-y-5 p-6">
                    <div>
                      <h3 className="text-[17px] font-bold text-slate-900">
                        Trình tạo tài liệu bài giảng chuyên nghiệp
                      </h3>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        Chọn phạm vi nội dung và mẫu thiết kế để xuất file thực tế tải ngay về máy.
                      </p>
                    </div>

                    {/* Chọn phạm vi nội dung */}
                    <div>
                      <label className="mb-2 block text-[13px] font-bold text-slate-700">
                        1. Chọn phạm vi nội dung cần xuất
                      </label>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {(Object.keys(EXPORT_SCOPE_LABELS) as ExportScope[]).map((scopeKey) => (
                          <button
                            key={scopeKey}
                            type="button"
                            onClick={() => setExportScope(scopeKey)}
                            className={cn(
                              "rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition",
                              exportScope === scopeKey
                                ? "border-[#123b6d] bg-[#eef3f9] font-bold text-[#123b6d]"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            )}
                          >
                            {EXPORT_SCOPE_LABELS[scopeKey]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Chọn Template */}
                    <div>
                      <label className="mb-2 block text-[13px] font-bold text-slate-700">
                        2. Chọn mẫu giao diện tài liệu (Template)
                      </label>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {(Object.keys(EXPORT_TEMPLATE_THEMES) as ExportTemplate[]).map((tplKey) => {
                          const t = EXPORT_TEMPLATE_THEMES[tplKey];
                          return (
                            <button
                              key={tplKey}
                              type="button"
                              onClick={() => setExportTemplate(tplKey)}
                              className={cn(
                                "rounded-xl border p-3.5 text-left transition",
                                exportTemplate === tplKey
                                  ? "border-[#123b6d] bg-[#eef3f9]/80 ring-1 ring-[#123b6d]"
                                  : "border-slate-200 bg-white hover:bg-slate-50"
                              )}
                            >
                              <div className="mb-2 flex items-center gap-1.5">
                                <span
                                  className="h-4 w-4 rounded-full"
                                  style={{ backgroundColor: `#${t.primaryHex}` }}
                                />
                                <span
                                  className="h-4 w-4 rounded-full"
                                  style={{ backgroundColor: `#${t.accentHex}` }}
                                />
                              </div>
                              <p className="text-[13px] font-bold text-slate-900">{t.name}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 4 nút xuất định dạng */}
                    <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={exportingFormat !== null}
                        onClick={() => handleDownloadOffice("docx")}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#123b6d] px-4 py-3 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#0e2f58] disabled:opacity-60"
                      >
                        <FileText className="h-4 w-4" />
                        <span>
                          {exportingFormat === "docx"
                            ? "Đang tạo file Word..."
                            : "Xuất & Tải Word (.docx)"}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={exportingFormat !== null}
                        onClick={() => handleDownloadOffice("pptx")}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#0284c7] px-4 py-3 text-[14px] font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-60"
                      >
                        <FileSpreadsheet className="h-4 w-4" />
                        <span>
                          {exportingFormat === "pptx"
                            ? "Đang tạo Slide..."
                            : "Xuất & Tải PowerPoint (.pptx)"}
                        </span>
                      </button>

                      <Link
                        href={`/kho-kien-thuc/in/${lesson.id}?scope=${exportScope}&template=${exportTemplate}`}
                        target="_blank"
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-slate-800 transition hover:bg-slate-50"
                      >
                        <Printer className="h-4 w-4 text-rose-600" />
                        <span>Xuất PDF chuẩn in A4 (KaTeX)</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setPresentOpen(true)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50/70 px-4 py-3 text-[14px] font-semibold text-purple-800 transition hover:bg-purple-100"
                      >
                        <Presentation className="h-4 w-4" />
                        <span>Trình chiếu trực tiếp trên web</span>
                      </button>
                    </div>
                  </div>

                  {/* Lịch sử xuất tài liệu */}
                  {lesson.teachingMaterials.length > 0 && (
                    <div className="tutor-card p-5">
                      <h4 className="mb-3 text-[14px] font-bold text-slate-800">
                        Lịch sử tài liệu đã xuất cho bài học này
                      </h4>
                      <div className="divide-y divide-slate-100 text-[13px]">
                        {lesson.teachingMaterials.map((tm) => (
                          <div
                            key={tm.id}
                            className="flex items-center justify-between py-2.5"
                          >
                            <div>
                              <p className="font-semibold text-slate-800">{tm.title}</p>
                              <p className="text-[12px] text-slate-500">
                                Template: {tm.templateName}
                              </p>
                            </div>
                            <span className="rounded-md bg-[#eef3f9] px-2.5 py-1 font-mono text-[11px] font-bold text-[#123b6d]">
                              {tm.format}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Fullscreen Slide Mode */}
      <PresentationModal
        open={presentOpen}
        onClose={() => setPresentOpen(false)}
        slides={presentationSlides}
      />

      {/* Modal Thêm / Sửa Mục Kiến Thức */}
      {kcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#38a3e8]" />
                <h2 className="text-[18px] font-bold text-slate-900">
                  {editingKcId ? "Chỉnh sửa mục kiến thức" : "Thêm mục kiến thức mới"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setKcModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveKc} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Loại nội dung
                  </label>
                  <select
                    value={kcType}
                    onChange={(e) => setKcType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
                  >
                    {Object.entries(SECTION_TYPE_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Tiêu đề mục *
                  </label>
                  <input
                    type="text"
                    required
                    value={kcTitle}
                    onChange={(e) => setKcTitle(e.target.value)}
                    placeholder="Ví dụ: Quy tắc phủ định mệnh đề chứa lượng từ"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Nội dung (hỗ trợ KaTeX inline $...$ và block $$...$$) *
                </label>
                <textarea
                  rows={5}
                  required
                  value={kcContent}
                  onChange={(e) => setKcContent(e.target.value)}
                  placeholder="Nhập nội dung lý thuyết, ví dụ: Với $\triangle ABC$, ta có $$a^2 = b^2 + c^2 - 2bc\cos A$$"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[13px] outline-none focus:border-[#38a3e8]"
                />
              </div>

              {kcContent.trim() && (
                <div className="rounded-xl border border-sky-100 bg-[#f7f9fc] p-3.5">
                  <p className="mb-1 text-[11px] font-bold text-[#0284c7] uppercase">
                    Xem trước KaTeX
                  </p>
                  <div className="text-[14px] text-slate-800">
                    <MathText text={kcContent} />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Ghi chú riêng của gia sư
                </label>
                <input
                  type="text"
                  value={kcNote}
                  onChange={(e) => setKcNote(e.target.value)}
                  placeholder="Nhấn mạnh khi giảng cho học sinh..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setKcModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingKc}
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  {savingKc ? "Đang lưu..." : "Lưu nội dung"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa Dạng Toán */}
      {mtModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-slate-900">
                {editingMtId ? "Chỉnh sửa dạng toán" : "Thêm dạng toán mới (chuẩn 10 mục)"}
              </h2>
              <button
                type="button"
                onClick={() => setMtModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMt} className="space-y-4">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  1. Tên dạng toán *
                </label>
                <input
                  type="text"
                  required
                  value={mtName}
                  onChange={(e) => setMtName(e.target.value)}
                  placeholder="Ví dụ: Tìm tọa độ vectơ và kiểm tra 3 điểm thẳng hàng"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px] outline-none focus:border-[#38a3e8]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    2. Dấu hiệu nhận biết
                  </label>
                  <textarea
                    rows={2}
                    value={mtSigns}
                    onChange={(e) => setMtSigns(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    3. Phương pháp giải
                  </label>
                  <textarea
                    rows={2}
                    value={mtMethod}
                    onChange={(e) => setMtMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    4. Công thức cần nhớ (LaTeX, mỗi dòng 1 công thức)
                  </label>
                  <textarea
                    rows={3}
                    value={mtFormulas}
                    onChange={(e) => setMtFormulas(e.target.value)}
                    placeholder="a^2 = b^2 + c^2 - 2bc\cos A"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[12.5px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    5. Các bước giải chi tiết (mỗi dòng 1 bước)
                  </label>
                  <textarea
                    rows={3}
                    value={mtSteps}
                    onChange={(e) => setMtSteps(e.target.value)}
                    placeholder="Bước 1: ..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
              </div>

              {/* 3 mức độ ví dụ */}
              <div className="space-y-3 rounded-xl bg-[#f7f9fc] p-4">
                <p className="text-[12px] font-bold text-[#123b6d] uppercase">
                  6–8. Hệ thống ví dụ phân hóa (hỗ trợ KaTeX $...$)
                </p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <input
                    type="text"
                    value={mtBasicProb}
                    onChange={(e) => setMtBasicProb(e.target.value)}
                    placeholder="Đề Ví dụ cơ bản"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    value={mtBasicSol}
                    onChange={(e) => setMtBasicSol(e.target.value)}
                    placeholder="Lời giải Ví dụ cơ bản"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    value={mtAppProb}
                    onChange={(e) => setMtAppProb(e.target.value)}
                    placeholder="Đề Ví dụ vận dụng"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    value={mtAppSol}
                    onChange={(e) => setMtAppSol(e.target.value)}
                    placeholder="Lời giải Ví dụ vận dụng"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    value={mtAdvProb}
                    onChange={(e) => setMtAdvProb(e.target.value)}
                    placeholder="Đề Ví dụ nâng cao"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    value={mtAdvSol}
                    onChange={(e) => setMtAdvSol(e.target.value)}
                    placeholder="Lời giải Ví dụ nâng cao"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMtModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingMt}
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  {savingMt ? "Đang lưu..." : "Lưu dạng toán"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
