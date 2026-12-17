"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  AlertCircle,
  Phone,
  Target,
  Pencil,
  Trash2,
  BookOpenCheck,
  BarChart3,
  ClipboardList,
  X,
  CheckCircle2,
  Sparkles,
  NotebookPen,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { cn } from "@/lib/utils";

export interface StudentDetailItem {
  id: string;
  fullName: string;
  className: string;
  contactInfo: string;
  parentContact: string;
  startDate: string;
  learningGoal: string;
  currentLevel: string;
  needsAttention: boolean;
  attentionTag: string;
  attentionNote: string;
  notes: string;
  studyRecords: Array<{
    id: string;
    studyDate: string;
    durationMinutes: number;
    taughtContent: string;
    completedWork: string;
    weakPoints: string;
    tutorFeedback: string;
    homeworkToDo: string;
    nextSessionPlan: string;
    lesson: { id: string; lessonNumber: string; title: string } | null;
    sessionNote?: { id: string; title: string } | null;
  }>;
  assessments: Array<{
    id: string;
    title: string;
    assessmentDate: string;
    score: number;
    maxScore: number;
    correctCount: number;
    totalCount: number;
    mistakeNotes: string;
    rating: string;
    chapter: { id: string; romanNumber: string; title: string } | null;
  }>;
  exerciseSets: Array<{
    id: string;
    code: string;
    title: string;
    mode: string;
    createdAt: string;
  }>;
}

interface StudentWorkspaceProps {
  initialStudents: StudentDetailItem[];
  lessons: Array<{ id: string; lessonNumber: string; title: string; chapterRoman: string }>;
}

const LEVEL_BADGE: Record<string, string> = {
  Giỏi: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Khá: "bg-sky-50 text-sky-700 border-sky-200",
  "Trung bình": "bg-amber-50 text-amber-800 border-amber-200",
  Yếu: "bg-rose-50 text-rose-700 border-rose-200",
};

export function StudentWorkspace({ initialStudents, lessons }: StudentWorkspaceProps) {
  const router = useRouter();
  const [students, setStudents] = useState<StudentDetailItem[]>(initialStudents);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(initialStudents[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<"analytics" | "records" | "exercises">("analytics");
  const [toast, setToast] = useState("");

  // Student Add/Edit Modal
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentDetailItem | null>(null);
  const [stName, setStName] = useState("");
  const [stClass, setStClass] = useState("11A1");
  const [stContact, setStContact] = useState("");
  const [stParent, setStParent] = useState("");
  const [stGoal, setStGoal] = useState("");
  const [stLevel, setStLevel] = useState("Khá");
  const [stAttention, setStAttention] = useState(false);
  const [stAttTag, setStAttTag] = useState("");
  const [stAttNote, setStAttNote] = useState("");
  const [stNotes, setStNotes] = useState("");
  const [savingStudent, setSavingStudent] = useState(false);

  // Study Record Modal
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [recDate, setRecDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [recDuration, setRecDuration] = useState(90);
  const [recLessonId, setRecLessonId] = useState(lessons[0]?.id ?? "");
  const [recTaught, setRecTaught] = useState("");
  const [recCompleted, setRecCompleted] = useState("");
  const [recWeak, setRecWeak] = useState("");
  const [recFeedback, setRecFeedback] = useState("");
  const [recHomework, setRecHomework] = useState("");
  const [recNext, setRecNext] = useState("");
  const [savingRec, setSavingRec] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.attentionTag.toLowerCase().includes(q)
    );
  }, [students, search]);

  const selected = useMemo(
    () => students.find((s) => s.id === selectedId) ?? students[0] ?? null,
    [students, selectedId]
  );

  // Phân tích năng lực theo chương cho học sinh đang chọn
  const competency = useMemo(() => {
    if (!selected) return { chart: [], weakChapters: [] as string[], avg: 0 };
    const map = new Map<string, { chapter: string; title: string; sum: number; count: number }>();
    let totalSum = 0;

    for (const a of selected.assessments) {
      totalSum += a.score;
      const key = a.chapter ? `Ch.${a.chapter.romanNumber}` : "Tổng hợp";
      const prev = map.get(key) ?? {
        chapter: key,
        title: a.chapter?.title ?? "Tổng hợp",
        sum: 0,
        count: 0,
      };
      prev.sum += a.score;
      prev.count += 1;
      map.set(key, prev);
    }

    const chart = Array.from(map.values()).map((c) => {
      const avg = Number((c.sum / c.count).toFixed(1));
      const rating =
        avg >= 8.5 ? "Tốt" : avg >= 7.0 ? "Khá" : avg >= 5.5 ? "Cần cải thiện" : "Cần ôn tập";
      return { ...c, avg, rating };
    });

    const weakChapters = chart
      .filter((c) => c.avg < 7.0)
      .map((c) => `${c.chapter}: ${c.title} (${c.avg}đ)`);

    const avg =
      selected.assessments.length > 0
        ? Number((totalSum / selected.assessments.length).toFixed(1))
        : 0;

    return { chart, weakChapters, avg };
  }, [selected]);

  const openAddStudent = () => {
    setEditingStudent(null);
    setStName("");
    setStClass("11A1");
    setStContact("");
    setStParent("");
    setStGoal("");
    setStLevel("Khá");
    setStAttention(false);
    setStAttTag("");
    setStAttNote("");
    setStNotes("");
    setStudentModalOpen(true);
  };

  const openEditStudent = (st: StudentDetailItem) => {
    setEditingStudent(st);
    setStName(st.fullName);
    setStClass(st.className);
    setStContact(st.contactInfo);
    setStParent(st.parentContact);
    setStGoal(st.learningGoal);
    setStLevel(st.currentLevel);
    setStAttention(st.needsAttention);
    setStAttTag(st.attentionTag);
    setStAttNote(st.attentionNote);
    setStNotes(st.notes);
    setStudentModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stName.trim()) return;
    setSavingStudent(true);
    try {
      const url = editingStudent ? `/api/students/${editingStudent.id}` : "/api/students";
      const method = editingStudent ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: stName.trim(),
          className: stClass.trim() || "11A1",
          contactInfo: stContact.trim(),
          parentContact: stParent.trim(),
          learningGoal: stGoal.trim(),
          currentLevel: stLevel,
          needsAttention: stAttention,
          attentionTag: stAttTag.trim(),
          attentionNote: stAttNote.trim(),
          notes: stNotes.trim(),
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        setStudents((prev) =>
          editingStudent
            ? prev.map((s) => (s.id === editingStudent.id ? saved : s))
            : [...prev, saved]
        );
        setSelectedId(saved.id);
        setStudentModalOpen(false);
        notify(editingStudent ? "Đã cập nhật hồ sơ học sinh." : "Đã thêm học sinh mới.");
      }
    } finally {
      setSavingStudent(false);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm("Xóa hồ sơ học sinh này và toàn bộ lịch sử liên quan?")) return;
    const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStudents((prev) => prev.filter((s) => s.id !== id));
      notify("Đã xóa hồ sơ học sinh.");
    }
  };

  const saveRecordAndOptionallyCreatePack = async (redirectToPack: boolean) => {
    if (!selected || !recTaught.trim()) return;
    setSavingRec(true);
    try {
      const res = await fetch("/api/study-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selected.id,
          lessonId: recLessonId || null,
          studyDate: recDate,
          durationMinutes: Number(recDuration) || 90,
          taughtContent: recTaught.trim(),
          completedWork: recCompleted.trim(),
          weakPoints: recWeak.trim(),
          tutorFeedback: recFeedback.trim(),
          homeworkToDo: recHomework.trim(),
          nextSessionPlan: recNext.trim(),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setStudents((prev) =>
          prev.map((s) =>
            s.id === selected.id
              ? { ...s, studyRecords: [created, ...s.studyRecords] }
              : s
          )
        );
        const params = new URLSearchParams({
          mode: "new",
          studentId: selected.id,
          studyRecordId: created.id,
          date: recDate,
          title: recTaught.trim().slice(0, 80),
          rawNotes: recTaught.trim(),
          weakPoints: recWeak.trim(),
          homework: recHomework.trim(),
        });
        if (recLessonId) params.set("lessonId", recLessonId);

        setRecordModalOpen(false);
        setRecTaught("");
        setRecCompleted("");
        setRecWeak("");
        setRecFeedback("");
        setRecHomework("");
        setRecNext("");
        if (redirectToPack) {
          router.push(`/ghi-chu-buoi-hoc?${params.toString()}`);
        } else {
          notify("Đã ghi nhận nhật ký buổi học mới.");
        }
      }
    } finally {
      setSavingRec(false);
    }
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveRecordAndOptionallyCreatePack(false);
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
            <span className="font-medium text-slate-700">Quản lý học sinh</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Quản lý học sinh nội bộ
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Theo dõi hồ sơ, nhật ký từng buổi dạy và phân tích năng lực Toán 11 theo từng chương.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddStudent}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm học sinh</span>
        </button>
      </header>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Split Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Danh sách học sinh */}
        <aside className="tutor-card flex max-h-[78vh] flex-col overflow-hidden xl:col-span-4">
          <div className="border-b border-slate-100 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên học sinh, lớp..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] pr-3 pl-9 text-[13px] outline-none focus:border-[#38a3e8] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto p-2">
            {filteredStudents.map((st) => {
              const active = selected?.id === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedId(st.id)}
                  className={cn(
                    "flex w-full flex-col rounded-xl px-3.5 py-3 text-left transition",
                    active ? "bg-[#123b6d] text-white" : "hover:bg-[#eef3f9]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14.5px] font-bold">{st.fullName}</span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10.5px] font-semibold",
                        active
                          ? "border-white/30 bg-white/15 text-white"
                          : LEVEL_BADGE[st.currentLevel] ?? "bg-slate-100 text-slate-600"
                      )}
                    >
                      {st.currentLevel}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "mt-1 flex items-center justify-between text-[12px]",
                      active ? "text-sky-100" : "text-slate-500"
                    )}
                  >
                    <span>
                      Lớp {st.className} · {st.assessments.length} bài KT
                    </span>
                    {st.needsAttention && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold",
                          active ? "text-amber-200" : "text-rose-600"
                        )}
                      >
                        <AlertCircle className="h-3.5 w-3.5" />
                        {st.attentionTag || "Lưu ý"}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Hồ sơ chi tiết học sinh */}
        <section className="space-y-5 xl:col-span-8">
          {!selected ? (
            <div className="tutor-card p-10 text-center text-sm text-slate-500">
              Chọn một học sinh bên trái để xem hồ sơ học tập.
            </div>
          ) : (
            <>
              {/* Profile card */}
              <div className="tutor-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[22px] font-bold text-slate-900">
                        {selected.fullName}
                      </h2>
                      <span className="rounded-md bg-[#eef3f9] px-2.5 py-0.5 text-[12px] font-bold text-[#123b6d]">
                        Lớp {selected.className}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold",
                          LEVEL_BADGE[selected.currentLevel] ?? "bg-slate-100"
                        )}
                      >
                        Trình độ: {selected.currentLevel}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-4 text-[13px] text-slate-600">
                      {selected.contactInfo && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#38a3e8]" />
                          {selected.contactInfo}
                        </span>
                      )}
                      {selected.parentContact && (
                        <span>Phụ huynh: {selected.parentContact}</span>
                      )}
                    </div>

                    {selected.learningGoal && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-slate-700">
                        <Target className="h-4 w-4 text-emerald-600" />
                        <strong>Mục tiêu:</strong> {selected.learningGoal}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditStudent(selected)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Sửa hồ sơ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(selected.id)}
                      className="rounded-xl border border-rose-200 p-1.5 text-rose-500 hover:bg-rose-50"
                      title="Xóa học sinh"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {selected.notes && (
                  <div className="mt-4 rounded-xl bg-[#f3e8ff]/55 px-4 py-3 text-[13px] text-purple-950">
                    <strong>Nhận xét gia sư: </strong>
                    {selected.notes}
                  </div>
                )}

                {/* 3 tabs */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {[
                    { id: "analytics" as const, label: `Phân tích năng lực (ĐTB: ${competency.avg})`, icon: BarChart3 },
                    { id: "records" as const, label: `Nhật ký buổi học (${selected.studyRecords.length})`, icon: BookOpenCheck },
                    { id: "exercises" as const, label: `Bài tập đã giao (${selected.exerciseSets.length})`, icon: ClipboardList },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition",
                          activeTab === t.id
                            ? "bg-[#123b6d] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 1: PHÂN TÍCH NĂNG LỰC */}
              {activeTab === "analytics" && (
                <div className="space-y-4">
                  {competency.chart.length > 0 && (
                    <div className="tutor-card p-6">
                      <h3 className="mb-4 text-[15px] font-bold text-slate-900">
                        Biểu đồ năng lực theo từng chương
                      </h3>
                      <div className="h-[210px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={competency.chart} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis dataKey="chapter" tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 10]} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip formatter={(val: number) => [`${val} điểm`, "Trung bình"]} />
                            <Bar dataKey="avg" fill="#38a3e8" radius={[8, 8, 0, 0]} maxBarSize={44} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {competency.chart.map((c, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between rounded-xl bg-[#f7f9fc] px-3.5 py-2.5 text-[13px]"
                          >
                            <span className="font-semibold text-slate-800">
                              {c.chapter}: {c.title}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[11.5px] font-bold",
                                c.avg >= 8.5
                                  ? "bg-emerald-50 text-emerald-700"
                                  : c.avg >= 7.0
                                  ? "bg-sky-50 text-sky-700"
                                  : "bg-rose-50 text-rose-700"
                              )}
                            >
                              {c.avg}đ · {c.rating}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {competency.weakChapters.length > 0 && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                      <p className="text-[14px] font-bold text-amber-900">
                        Đề xuất ôn tập cá nhân hóa
                      </p>
                      <p className="mt-1 text-[13px] text-amber-800">
                        Chuyên đề cần củng cố: {competency.weakChapters.join(" • ")}.
                      </p>
                      <Link
                        href="/luyen-tap"
                        className="mt-3 inline-flex rounded-xl bg-[#123b6d] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#0e2f58]"
                      >
                        Tạo bộ luyện tập bổ trợ ngay →
                      </Link>
                    </div>
                  )}

                  <div className="tutor-card p-5">
                    <h3 className="mb-3 text-[15px] font-bold text-slate-900">
                      Lịch sử điểm kiểm tra ({selected.assessments.length})
                    </h3>
                    {selected.assessments.length === 0 ? (
                      <p className="text-sm text-slate-400">Chưa có kết quả kiểm tra nào.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 text-[13.5px]">
                        {selected.assessments.map((a) => (
                          <div key={a.id} className="flex items-center justify-between py-3">
                            <div>
                              <p className="font-semibold text-slate-800">{a.title}</p>
                              <p className="text-[12px] text-slate-500">
                                Đúng {a.correctCount}/{a.totalCount} câu · Đánh giá: {a.rating}
                              </p>
                            </div>
                            <span className="rounded-xl bg-[#eef3f9] px-3 py-1 text-[15px] font-bold text-[#123b6d]">
                              {a.score} / {a.maxScore}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: NHẬT KÝ BUỔI HỌC */}
              {activeTab === "records" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-bold text-slate-900">
                      Lịch sử các buổi dạy
                    </h3>
                    <button
                      type="button"
                      onClick={() => setRecordModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#123b6d] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Ghi nhận buổi học</span>
                    </button>
                  </div>

                  {selected.studyRecords.length === 0 ? (
                    <div className="tutor-card p-8 text-center text-sm text-slate-500">
                      Chưa có nhật ký buổi học nào cho {selected.fullName}.
                    </div>
                  ) : (
                    selected.studyRecords.map((rec) => (
                      <article key={rec.id} className="tutor-card space-y-2 p-5 text-[13.5px]">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#123b6d]">
                            {new Date(rec.studyDate).toLocaleDateString("vi-VN")} ·{" "}
                            {rec.durationMinutes} phút
                          </span>
                          {rec.lesson && (
                            <span className="rounded-full bg-[#eef3f9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#123b6d]">
                              {rec.lesson.lessonNumber}. {rec.lesson.title}
                            </span>
                          )}
                        </div>
                        <p>
                          <strong>Nội dung đã dạy:</strong> {rec.taughtContent}
                        </p>
                        {rec.weakPoints && (
                          <p className="text-rose-700">
                            <strong>Phần chưa hiểu rõ:</strong> {rec.weakPoints}
                          </p>
                        )}
                        {rec.homeworkToDo && (
                          <p className="text-slate-700">
                            <strong>Bài tập cần ôn thêm:</strong> {rec.homeworkToDo}
                          </p>
                        )}
                        {rec.nextSessionPlan && (
                          <p className="text-[#0284c7]">
                            <strong>Dự kiến buổi tiếp theo:</strong> {rec.nextSessionPlan}
                          </p>
                        )}
                        <div className="pt-2">
                          {rec.sessionNote ? (
                            <Link
                              href={`/ghi-chu-buoi-hoc?id=${rec.sessionNote.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <NotebookPen className="h-3.5 w-3.5" />
                              Mở Phiếu Ghi Nhớ đã tạo
                            </Link>
                          ) : (
                            <Link
                              href={`/ghi-chu-buoi-hoc?${new URLSearchParams({
                                mode: "new",
                                studentId: selected.id,
                                studyRecordId: rec.id,
                                date: new Date(rec.studyDate).toISOString().slice(0, 10),
                                title: rec.taughtContent.slice(0, 80),
                                rawNotes: rec.taughtContent,
                                weakPoints: rec.weakPoints || "",
                                homework: rec.homeworkToDo || "",
                                ...(rec.lesson ? { lessonId: rec.lesson.id } : {}),
                              }).toString()}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-[12px] font-semibold text-sky-700 hover:bg-sky-100"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              Tạo Phiếu Ghi Nhớ gửi HS
                            </Link>
                          )}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: BÀI TẬP ĐÃ GIAO */}
              {activeTab === "exercises" && (
                <div className="tutor-card p-5">
                  {selected.exerciseSets.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      Chưa giao bộ bài tập riêng nào cho học sinh này.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {selected.exerciseSets.map((set) => (
                        <div key={set.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="text-[14px] font-bold text-slate-800">{set.title}</p>
                            <p className="text-[12px] text-slate-500">{set.code}</p>
                          </div>
                          <Link
                            href="/luyen-tap"
                            className="text-[12.5px] font-semibold text-[#0284c7] hover:underline"
                          >
                            Mở bộ luyện tập →
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Modal Thêm / Sửa Học Sinh */}
      {studentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#123b6d]">
                {editingStudent ? "Cập nhật hồ sơ học sinh" : "Thêm hồ sơ học sinh mới"}
              </h2>
              <button
                type="button"
                onClick={() => setStudentModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    required
                    value={stName}
                    onChange={(e) => setStName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Lớp *
                  </label>
                  <input
                    type="text"
                    required
                    value={stClass}
                    onChange={(e) => setStClass(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Liên hệ học sinh
                  </label>
                  <input
                    type="text"
                    value={stContact}
                    onChange={(e) => setStContact(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Trình độ hiện tại
                  </label>
                  <select
                    value={stLevel}
                    onChange={(e) => setStLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  >
                    <option value="Giỏi">Giỏi</option>
                    <option value="Khá">Khá</option>
                    <option value="Trung bình">Trung bình</option>
                    <option value="Yếu">Yếu</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Liên hệ phụ huynh
                </label>
                <input
                  type="text"
                  value={stParent}
                  onChange={(e) => setStParent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Mục tiêu học tập
                </label>
                <input
                  type="text"
                  value={stGoal}
                  onChange={(e) => setStGoal(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-rose-700">
                <input
                  type="checkbox"
                  checked={stAttention}
                  onChange={(e) => setStAttention(e.target.checked)}
                />
                <span>Đánh dấu &ldquo;Cần theo dõi&rdquo; trên Dashboard</span>
              </label>

              {stAttention && (
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-rose-50/60 p-3">
                  <input
                    type="text"
                    value={stAttTag}
                    onChange={(e) => setStAttTag(e.target.value)}
                    placeholder="Chủ đề (VD: Vectơ)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px]"
                  />
                  <input
                    type="text"
                    value={stAttNote}
                    onChange={(e) => setStAttNote(e.target.value)}
                    placeholder="Ghi chú ngắn cần nhắc"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Ghi chú riêng của gia sư
                </label>
                <textarea
                  rows={2}
                  value={stNotes}
                  onChange={(e) => setStNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  {savingStudent ? "Đang lưu..." : "Lưu hồ sơ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ghi nhận buổi học */}
      {recordModalOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#123b6d]">
                Ghi nhận buổi học — {selected.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setRecordModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Ngày học
                  </label>
                  <input
                    type="date"
                    value={recDate}
                    onChange={(e) => setRecDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Thời lượng (phút)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    value={recDuration}
                    onChange={(e) => setRecDuration(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Bài học liên kết
                </label>
                <select
                  value={recLessonId}
                  onChange={(e) => setRecLessonId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                >
                  <option value="">— Không chọn bài cụ thể —</option>
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      Ch.{l.chapterRoman} · {l.lessonNumber}. {l.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Nội dung đã dạy *
                </label>
                <textarea
                  rows={2}
                  required
                  value={recTaught}
                  onChange={(e) => setRecTaught(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Kiến thức học sinh chưa hiểu rõ
                </label>
                <input
                  type="text"
                  value={recWeak}
                  onChange={(e) => setRecWeak(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Bài tập cần ôn thêm
                  </label>
                  <input
                    type="text"
                    value={recHomework}
                    onChange={(e) => setRecHomework(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Dự kiến buổi tiếp theo
                  </label>
                  <input
                    type="text"
                    value={recNext}
                    onChange={(e) => setRecNext(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRecordModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={savingRec || !recTaught.trim()}
                  onClick={() => saveRecordAndOptionallyCreatePack(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-[13px] font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Lưu & Tạo Phiếu Ghi Nhớ
                </button>
                <button
                  type="submit"
                  disabled={savingRec}
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  {savingRec ? "Đang lưu..." : "Lưu nhật ký"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
