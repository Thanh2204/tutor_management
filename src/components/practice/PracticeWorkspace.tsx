"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  ListChecks,
  CheckSquare,
  FileDown,
  Trash2,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  Sliders,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { DIFFICULTY_META } from "@/lib/question-constants";
import { cn } from "@/lib/utils";

export interface PracticeSetItem {
  id: string;
  code: string;
  title: string;
  mode: string;
  description: string;
  estimatedMinutes: number;
  totalPoints: number;
  student: { id: string; fullName: string; className: string } | null;
  questions: Array<{
    id: string;
    orderIndex: number;
    points: number;
    question: {
      id: string;
      code: string;
      content: string;
      difficulty: string;
      questionType: string;
      correctAnswer: string;
      stepByStepSolution: string;
      answers: Array<{ label: string; content: string; isCorrect: boolean }>;
      lesson: {
        lessonNumber: string;
        title: string;
        chapter: { romanNumber: string; title: string };
      };
    };
  }>;
}

interface PracticeWorkspaceProps {
  initialSets: PracticeSetItem[];
  chapters: Array<{ id: string; romanNumber: string; title: string }>;
  lessons: Array<{ id: string; lessonNumber: string; title: string; chapterRoman: string }>;
  mathTypes: Array<{ id: string; name: string; lessonTitle: string }>;
  students: Array<{ id: string; fullName: string; className: string }>;
}

const MODE_BADGE: Record<string, { label: string; cls: string }> = {
  BY_LESSON: { label: "Theo bài học", cls: "bg-blue-50 text-[#123b6d]" },
  BY_MATH_TYPE: { label: "Theo dạng toán", cls: "bg-sky-50 text-sky-700" },
  MIXED: { label: "Trộn nhiều chủ đề", cls: "bg-purple-50 text-purple-700" },
  REMEDIAL: { label: "Bổ trợ lỗi sai", cls: "bg-rose-50 text-rose-700" },
};

export function PracticeWorkspace({
  initialSets,
  chapters,
  lessons,
  mathTypes,
  students,
}: PracticeWorkspaceProps) {
  const [sets, setSets] = useState<PracticeSetItem[]>(initialSets);
  const [activeTab, setActiveTab] = useState<"list" | "builder" | "grading">("list");
  const [selectedSetId, setSelectedSetId] = useState<string>(initialSets[0]?.id ?? "");
  const [showSol, setShowSol] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  // Builder state
  const [buildMode, setBuildMode] = useState<"MIXED" | "BY_LESSON" | "BY_MATH_TYPE">("MIXED");
  const [buildTitle, setBuildTitle] = useState("");
  const [buildLessonId, setBuildLessonId] = useState(lessons[0]?.id ?? "");
  const [buildMathTypeId, setBuildMathTypeId] = useState(mathTypes[0]?.id ?? "");
  const [buildCount, setBuildCount] = useState(6);
  const [buildMinutes, setBuildMinutes] = useState(45);
  const [buildStudentId, setBuildStudentId] = useState("");
  const [prioritizeImportant, setPrioritizeImportant] = useState(true);
  const [selectedDiffs, setSelectedDiffs] = useState<string[]>([
    "NHAN_BIET",
    "THONG_HIEU",
    "VAN_DUNG",
  ]);
  const [chapterWeights, setChapterWeights] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    chapters.slice(0, 4).forEach((c) => {
      map[c.id] = 25;
    });
    return map;
  });
  const [creating, setCreating] = useState(false);
  const [buildError, setBuildError] = useState("");

  // Grading state
  const [gradeStudentId, setGradeStudentId] = useState(students[0]?.id ?? "");
  const [studentChoices, setStudentChoices] = useState<Record<string, string>>({});
  const [manualScores, setManualScores] = useState<Record<string, number>>({});
  const [mistakeNotes, setMistakeNotes] = useState("");
  const [createRemedial, setCreateRemedial] = useState(true);
  const [savingGrade, setSavingGrade] = useState(false);

  const selectedSet = useMemo(
    () => sets.find((s) => s.id === selectedSetId) ?? sets[0] ?? null,
    [sets, selectedSetId]
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleCreateSet = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuildError("");
    const title =
      buildTitle.trim() ||
      (buildMode === "MIXED"
        ? `Bộ luyện tập tổng hợp (${buildCount} câu)`
        : buildMode === "BY_LESSON"
        ? `Luyện tập theo bài học (${buildCount} câu)`
        : `Luyện tập theo dạng toán (${buildCount} câu)`);

    setCreating(true);
    try {
      const weightsArr = Object.entries(chapterWeights)
        .filter(([, pct]) => pct > 0)
        .map(([chapterId, percent]) => ({ chapterId, percent }));

      const res = await fetch("/api/exercise-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          mode: buildMode,
          estimatedMinutes: Number(buildMinutes) || 45,
          totalPoints: 10,
          studentId: buildStudentId || null,
          autoConfig: {
            count: Number(buildCount) || 6,
            lessonId: buildMode === "BY_LESSON" ? buildLessonId : undefined,
            mathTypeId: buildMode === "BY_MATH_TYPE" ? buildMathTypeId : undefined,
            chapterWeights: buildMode === "MIXED" ? weightsArr : undefined,
            difficulties: selectedDiffs,
            prioritizeImportant,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBuildError(data.error || "Không thể tạo bộ luyện tập.");
        return;
      }

      setSets((prev) => [data, ...prev]);
      setSelectedSetId(data.id);
      setBuildTitle("");
      setActiveTab("list");
      notify(`Đã tạo bộ luyện tập ${data.code} (${data.questions.length} câu hỏi).`);
    } catch {
      setBuildError("Lỗi kết nối máy chủ.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSet = async (id: string) => {
    if (!confirm("Xóa bộ luyện tập này?")) return;
    const res = await fetch(`/api/exercise-sets/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSets((prev) => prev.filter((s) => s.id !== id));
      notify("Đã xóa bộ luyện tập.");
    }
  };

  const handleExportWord = async (
    setId: string,
    mode: "PAPER_ONLY" | "ANSWER_KEY" | "DETAILED_SOLUTIONS"
  ) => {
    setExporting(mode);
    try {
      const res = await fetch("/api/export/assessment-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "exerciseSet", id: setId, mode }),
      });
      if (!res.ok) {
        notify("Xuất file Word thất bại.");
        return;
      }
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="([^"]+)"/.exec(disp);
      const filename = match?.[1] ?? `bo-luyen-tap-${mode}.docx`;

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

  // Tính điểm tự động cho công cụ Chấm & Chữa bài
  const gradingSummary = useMemo(() => {
    if (!selectedSet) return { score: 0, correctCount: 0, wrongIds: [] as string[] };
    let score = 0;
    let correctCount = 0;
    const wrongIds: string[] = [];

    for (const entry of selectedSet.questions) {
      const q = entry.question;
      if (q.questionType === "TRAC_NGHIEM" && q.answers.length > 0) {
        const chosen = studentChoices[q.id];
        if (chosen && chosen.toUpperCase() === q.correctAnswer.trim().toUpperCase()) {
          score += entry.points;
          correctCount++;
        } else if (chosen) {
          wrongIds.push(q.id);
        }
      } else {
        const pt = manualScores[q.id] ?? 0;
        score += Math.min(entry.points, Math.max(0, pt));
        if (pt >= entry.points * 0.7) {
          correctCount++;
        } else {
          wrongIds.push(q.id);
        }
      }
    }

    return {
      score: Number(score.toFixed(2)),
      correctCount,
      wrongIds,
    };
  }, [selectedSet, studentChoices, manualScores]);

  const handleSaveGrading = async () => {
    if (!selectedSet) return;
    setSavingGrade(true);
    try {
      const res = await fetch(`/api/exercise-sets/${selectedSet.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: gradeStudentId,
          score: gradingSummary.score,
          maxScore: selectedSet.totalPoints,
          correctCount: gradingSummary.correctCount,
          totalCount: selectedSet.questions.length,
          wrongQuestionIds: gradingSummary.wrongIds,
          mistakeNotes,
          createRemedial,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.remedialSet) {
          // Refresh list so the new remedial set shows immediately
          const refreshed = await fetch("/api/exercise-sets");
          if (refreshed.ok) {
            const listData = await refreshed.json();
            setSets(listData.sets ?? []);
          }
          notify(
            `Đã lưu điểm (${gradingSummary.score}/${selectedSet.totalPoints}) và tạo bộ bài tập bổ trợ từ ${gradingSummary.wrongIds.length} câu sai!`
          );
        } else {
          notify(`Đã lưu kết quả chấm bài (${gradingSummary.score}/${selectedSet.totalPoints} điểm).`);
        }
      }
    } finally {
      setSavingGrade(false);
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
            <span className="font-medium text-slate-700">Luyện tập tổng hợp</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Luyện tập & Tạo bộ bài tập
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Tạo bộ luyện tập theo bài, theo dạng toán, trộn tỷ lệ % nhiều chương (Mixed Practice) và chấm chữa bài.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("builder")}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo bộ luyện tập mới</span>
        </button>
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
          { id: "list" as const, label: `Bộ luyện tập đã tạo (${sets.length})`, icon: ListChecks },
          { id: "builder" as const, label: "Tạo bộ luyện tập (Mixed / Theo bài)", icon: Sliders },
          { id: "grading" as const, label: "Chấm & Chữa bài + Tạo bộ bổ trợ", icon: CheckSquare },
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

      {/* TAB 1: DANH SÁCH & XEM TRƯỚC BỘ LUYỆN TẬP */}
      {activeTab === "list" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <aside className="space-y-3 xl:col-span-4">
            {sets.length === 0 ? (
              <div className="tutor-card p-6 text-center text-sm text-slate-500">
                Chưa có bộ luyện tập nào.
              </div>
            ) : (
              sets.map((s) => {
                const badge = MODE_BADGE[s.mode] ?? MODE_BADGE.MIXED;
                const active = selectedSet?.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedSetId(s.id)}
                    className={cn(
                      "tutor-card cursor-pointer p-4 transition",
                      active ? "border-[#123b6d] ring-1 ring-[#123b6d]" : "hover:border-sky-200"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", badge.cls)}>
                        {badge.label}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{s.code}</span>
                    </div>
                    <p className="mt-2 text-[14.5px] font-bold text-slate-900">{s.title}</p>
                    <div className="mt-2 flex items-center justify-between text-[12px] text-slate-500">
                      <span>
                        {s.questions.length} câu · {s.estimatedMinutes} phút
                      </span>
                      {s.student && (
                        <span className="font-medium text-[#123b6d]">{s.student.fullName}</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </aside>

          <section className="space-y-4 xl:col-span-8">
            {selectedSet ? (
              <div className="tutor-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="font-mono text-[12px] font-bold text-[#0284c7]">
                      {selectedSet.code}
                    </span>
                    <h2 className="mt-0.5 text-[20px] font-bold text-slate-900">
                      {selectedSet.title}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      {selectedSet.questions.length} câu hỏi · {selectedSet.estimatedMinutes} phút ·
                      Tổng {selectedSet.totalPoints} điểm
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSol((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {showSol ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span>{showSol ? "Ẩn lời giải" : "Hiện đáp án"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSet(selectedSet.id)}
                      className="rounded-xl border border-rose-200 p-1.5 text-rose-500 hover:bg-rose-50"
                      title="Xóa bộ luyện tập"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Thanh xuất Word 3 chế độ */}
                <div className="my-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#eef3f9] p-3">
                  <span className="mr-1 text-[12px] font-bold text-[#123b6d]">
                    Xuất file Word (.docx):
                  </span>
                  <button
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExportWord(selectedSet.id, "PAPER_ONLY")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#123b6d] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>{exporting === "PAPER_ONLY" ? "Đang xuất..." : "Phiếu đề học sinh"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExportWord(selectedSet.id, "ANSWER_KEY")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold text-[#123b6d] shadow-2xs hover:bg-slate-50 disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Bản đáp án riêng</span>
                  </button>
                  <button
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExportWord(selectedSet.id, "DETAILED_SOLUTIONS")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Lời giải chi tiết</span>
                  </button>
                </div>

                {/* Danh sách câu hỏi */}
                <div className="space-y-4">
                  {selectedSet.questions.map((entry, idx) => {
                    const q = entry.question;
                    const diff = DIFFICULTY_META[q.difficulty] ?? DIFFICULTY_META.THONG_HIEU;
                    return (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-100 bg-[#f7f9fc] p-4 text-[14px]"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-bold text-[#123b6d]">
                            Câu {idx + 1} ({entry.points}đ)
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[10.5px] font-semibold",
                              diff.badgeClass
                            )}
                          >
                            {diff.label}
                          </span>
                        </div>
                        <div className="text-slate-800">
                          <MathText text={q.content} />
                        </div>
                        {q.answers.length > 0 && (
                          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {q.answers.map((a) => (
                              <div key={a.label} className="rounded-lg bg-white px-3 py-1.5 text-[13px]">
                                <strong>{a.label}. </strong>
                                <MathText text={a.content} />
                              </div>
                            ))}
                          </div>
                        )}
                        {showSol && (
                          <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-[13px] text-slate-700">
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
            ) : (
              <div className="tutor-card p-10 text-center text-sm text-slate-500">
                Chọn một bộ luyện tập bên trái để xem chi tiết.
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: TẠO BỘ LUYỆN TẬP MỚI (MIXED / THEO BÀI / THEO DẠNG) */}
      {activeTab === "builder" && (
        <form onSubmit={handleCreateSet} className="tutor-card max-w-4xl space-y-5 p-6">
          <div className="flex items-center gap-2 text-[#123b6d]">
            <Sparkles className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[18px] font-bold">Thiết lập bộ luyện tập mới</h2>
          </div>

          {/* Chọn chế độ */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { id: "MIXED" as const, title: "Trộn nhiều chủ đề", desc: "Phân bổ tỷ lệ % theo từng chương" },
              { id: "BY_LESSON" as const, title: "Theo từng bài học", desc: "Lấy câu hỏi đúng bài SGK chọn" },
              { id: "BY_MATH_TYPE" as const, title: "Theo từng dạng toán", desc: "Luyện chuyên sâu 1 dạng bài" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBuildMode(m.id)}
                className={cn(
                  "rounded-xl border p-4 text-left transition",
                  buildMode === m.id
                    ? "border-[#123b6d] bg-[#eef3f9] ring-1 ring-[#123b6d]"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                )}
              >
                <p className="text-[14px] font-bold text-[#123b6d]">{m.title}</p>
                <p className="mt-0.5 text-[12px] text-slate-500">{m.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Tên bộ luyện tập
              </label>
              <input
                type="text"
                value={buildTitle}
                onChange={(e) => setBuildTitle(e.target.value)}
                placeholder="VD: Phiếu ôn tập tổng hợp giữa HK1 — Lớp 11A1"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px] outline-none focus:border-[#38a3e8]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Giao cho học sinh (tùy chọn)
              </label>
              <select
                value={buildStudentId}
                onChange={(e) => setBuildStudentId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
              >
                <option value="">— Dùng chung —</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} ({st.className})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {buildMode === "BY_LESSON" && (
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Chọn bài học
              </label>
              <select
                value={buildLessonId}
                onChange={(e) => setBuildLessonId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    Chương {l.chapterRoman} · {l.lessonNumber}. {l.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {buildMode === "BY_MATH_TYPE" && (
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Chọn dạng toán
              </label>
              <select
                value={buildMathTypeId}
                onChange={(e) => setBuildMathTypeId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {mathTypes.map((mt) => (
                  <option key={mt.id} value={mt.id}>
                    {mt.name} ({mt.lessonTitle})
                  </option>
                ))}
              </select>
            </div>
          )}

          {buildMode === "MIXED" && (
            <div className="rounded-xl bg-[#f7f9fc] p-4">
              <p className="mb-3 text-[13px] font-bold text-[#123b6d]">
                Phân bổ tỷ lệ (%) theo từng chương:
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {chapters.slice(0, 9).map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-[13px]"
                  >
                    <span className="truncate font-medium text-slate-700">
                      Ch.{ch.romanNumber}: {ch.title}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={5}
                        value={chapterWeights[ch.id] ?? 0}
                        onChange={(e) =>
                          setChapterWeights((prev) => ({
                            ...prev,
                            [ch.id]: Number(e.target.value),
                          }))
                        }
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-right text-[13px] font-bold text-[#123b6d]"
                      />
                      <span className="text-slate-400">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Số lượng câu hỏi
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={buildCount}
                onChange={(e) => setBuildCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Thời gian dự kiến (phút)
              </label>
              <input
                type="number"
                min={10}
                max={180}
                value={buildMinutes}
                onChange={(e) => setBuildMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={prioritizeImportant}
                  onChange={(e) => setPrioritizeImportant(e.target.checked)}
                />
                <span>Ưu tiên câu hỏi quan trọng</span>
              </label>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-slate-600">Mức độ khó bao gồm:</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(DIFFICULTY_META).map(([k, v]) => {
                const checked = selectedDiffs.includes(k);
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      setSelectedDiffs((prev) =>
                        checked ? prev.filter((x) => x !== k) : [...prev, k]
                      )
                    }
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition",
                      checked ? v.badgeClass : "border-slate-200 bg-white text-slate-400"
                    )}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>

          {buildError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-[13px] text-rose-600">
              {buildError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-[#123b6d] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
            >
              {creating ? "Đang tổng hợp bộ bài..." : "Tạo bộ luyện tập ngay"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: CÔNG CỤ CHẤM & CHỮA BÀI */}
      {activeTab === "grading" && (
        <div className="tutor-card space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-[18px] font-bold text-slate-900">
                Công cụ chấm & chữa bài cho gia sư
              </h2>
              <p className="text-[13px] text-slate-500">
                Chấm trắc nghiệm tự động, nhập điểm tự luận, lưu kết quả và tạo ngay bộ bổ trợ từ câu sai.
              </p>
            </div>

            <div className="rounded-xl bg-[#eef3f9] px-4 py-2 text-right">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Điểm tạm tính</p>
              <p className="text-[22px] font-bold text-[#123b6d]">
                {gradingSummary.score} / {selectedSet?.totalPoints ?? 10}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Chọn bộ bài tập cần chấm
              </label>
              <select
                value={selectedSet?.id ?? ""}
                onChange={(e) => {
                  setSelectedSetId(e.target.value);
                  setStudentChoices({});
                  setManualScores({});
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {sets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.questions.length} câu)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                Học sinh làm bài
              </label>
              <select
                value={gradeStudentId}
                onChange={(e) => setGradeStudentId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} · {st.className}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedSet && (
            <div className="space-y-3">
              {selectedSet.questions.map((entry, idx) => {
                const q = entry.question;
                const isMcq = q.questionType === "TRAC_NGHIEM" && q.answers.length > 0;
                const chosen = studentChoices[q.id];
                const isRight =
                  isMcq && chosen && chosen.toUpperCase() === q.correctAnswer.trim().toUpperCase();

                return (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-[#f7f9fc] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex-1 text-[13.5px]">
                      <p className="font-bold text-[#123b6d]">
                        Câu {idx + 1} ({entry.points}đ) — Đáp án đúng:{" "}
                        <span className="text-emerald-700">
                          <MathText text={q.correctAnswer} />
                        </span>
                      </p>
                      <div className="mt-1 text-slate-700">
                        <MathText text={q.content} />
                      </div>
                    </div>

                    {isMcq ? (
                      <div className="flex shrink-0 items-center gap-1.5">
                        {q.answers.map((a) => (
                          <button
                            key={a.label}
                            type="button"
                            onClick={() =>
                              setStudentChoices((prev) => ({ ...prev, [q.id]: a.label }))
                            }
                            className={cn(
                              "h-9 w-9 rounded-lg border text-[13px] font-bold transition",
                              chosen === a.label
                                ? isRight
                                  ? "border-emerald-500 bg-emerald-600 text-white"
                                  : "border-rose-500 bg-rose-600 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                            )}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-[12px] text-slate-500">Điểm:</span>
                        <input
                          type="number"
                          min={0}
                          max={entry.points}
                          step={0.25}
                          value={manualScores[q.id] ?? 0}
                          onChange={(e) =>
                            setManualScores((prev) => ({
                              ...prev,
                              [q.id]: Number(e.target.value),
                            }))
                          }
                          className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center text-[13px] font-bold"
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Ghi nhận lỗi sai & câu cần giảng lại
                  </label>
                  <textarea
                    rows={2}
                    value={mistakeNotes}
                    onChange={(e) => setMistakeNotes(e.target.value)}
                    placeholder="VD: Hay nhầm dấu ngoặc hiệu tập hợp và quy tắc hiệu vectơ..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-purple-800">
                    <input
                      type="checkbox"
                      checked={createRemedial}
                      onChange={(e) => setCreateRemedial(e.target.checked)}
                    />
                    <span>
                      Tự động tạo bộ bài tập bổ trợ từ {gradingSummary.wrongIds.length} câu làm sai
                    </span>
                  </label>

                  <button
                    type="button"
                    disabled={savingGrade}
                    onClick={handleSaveGrading}
                    className="rounded-xl bg-[#123b6d] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                  >
                    {savingGrade ? "Đang lưu kết quả..." : "Lưu kết quả chấm bài"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
