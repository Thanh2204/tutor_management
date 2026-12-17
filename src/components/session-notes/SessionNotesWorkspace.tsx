"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Sparkles,
  Search,
  Trash2,
  NotebookPen,
  CheckCircle2,
  Clock,
  Send,
  Layers,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MemoryPackPreview } from "@/components/session-notes/MemoryPackPreview";
import type { SessionNoteDTO, StudyMemoryPack } from "@/lib/memory-pack-types";

interface StudentOption {
  id: string;
  fullName: string;
  className: string;
}

interface LessonOption {
  id: string;
  lessonNumber: string;
  title: string;
  chapterRoman: string;
  chapterTitle: string;
}

interface SessionNotesWorkspaceProps {
  initialNotes: SessionNoteDTO[];
  students: StudentOption[];
  lessons: LessonOption[];
  geminiConfigured: boolean;
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  SENT: { label: "Đã gửi HS", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  READY: { label: "Sẵn sàng gửi", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  DRAFT: { label: "Bản nháp", cls: "bg-slate-100 text-slate-600 border-slate-200" },
};

const QUICK_TOPIC_CHIPS = [
  "Lượng giác & Công thức lượng giác",
  "Cấp số cộng (CSC)",
  "Cấp số nhân (CSN)",
  "Mẫu số liệu ghép nhóm",
  "Đường thẳng & Mặt phẳng không gian",
  "Giới hạn dãy số & hàm số (Lim)",
  "Hàm số liên tục",
];

export function SessionNotesWorkspace({
  initialNotes,
  students,
  lessons,
  geminiConfigured,
}: SessionNotesWorkspaceProps) {
  const searchParams = useSearchParams();
  const [notes, setNotes] = useState<SessionNoteDTO[]>(initialNotes);
  const [selectedId, setSelectedId] = useState<string>(initialNotes[0]?.id ?? "");
  const [leftTab, setLeftTab] = useState<"list" | "compose">("list");
  const [search, setSearch] = useState("");
  const [lessonSearch, setLessonSearch] = useState("");
  const [toast, setToast] = useState("");

  // Composer state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [studentId, setStudentId] = useState<string>("");
  const [studyRecordId, setStudyRecordId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>([]);
  const [customTopics, setCustomTopics] = useState<string[]>([]);
  const [rawNotes, setRawNotes] = useState("");
  const [weakPoints, setWeakPoints] = useState("");
  const [homeworkNotes, setHomeworkNotes] = useState("");
  const [generating, setGenerating] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // Pre-fill từ URL params khi chuyển từ trang Quản lý học sinh (Nhật ký buổi học)
  useEffect(() => {
    const mode = searchParams.get("mode");
    const openId = searchParams.get("id");
    if (openId) {
      setSelectedId(openId);
      setLeftTab("list");
      return;
    }
    if (mode === "new") {
      setEditingNoteId(null);
      setStudentId(searchParams.get("studentId") || "");
      setStudyRecordId(searchParams.get("studyRecordId") || null);
      setTitle(searchParams.get("title") || "");
      setSessionDate(searchParams.get("date") || new Date().toISOString().slice(0, 10));
      const lId = searchParams.get("lessonId");
      setSelectedLessonIds(lId ? [lId] : []);
      setRawNotes(searchParams.get("rawNotes") || "");
      setWeakPoints(searchParams.get("weakPoints") || "");
      setHomeworkNotes(searchParams.get("homework") || "");
      setLeftTab("compose");
    }
  }, [searchParams]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.student?.fullName || "").toLowerCase().includes(q) ||
        n.rawNotes.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const filteredLessons = useMemo(() => {
    const q = lessonSearch.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.lessonNumber.toLowerCase().includes(q) ||
        l.chapterTitle.toLowerCase().includes(q)
    );
  }, [lessons, lessonSearch]);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? notes[0] ?? null,
    [notes, selectedId]
  );

  const openNewComposer = () => {
    setEditingNoteId(null);
    setStudentId("");
    setStudyRecordId(null);
    setTitle("");
    setSessionDate(new Date().toISOString().slice(0, 10));
    setSelectedLessonIds([]);
    setCustomTopics([]);
    setRawNotes("");
    setWeakPoints("");
    setHomeworkNotes("");
    setLeftTab("compose");
  };

  const openEditComposer = (note: SessionNoteDTO) => {
    setEditingNoteId(note.id);
    setStudentId(note.studentId || "");
    setStudyRecordId(note.studyRecordId);
    setTitle(note.title);
    setSessionDate(note.sessionDate);
    setSelectedLessonIds(note.selectedLessonIds);
    setCustomTopics(note.customTopics);
    setRawNotes(note.rawNotes);
    setWeakPoints(note.weakPoints);
    setHomeworkNotes(note.homeworkNotes);
    setLeftTab("compose");
  };

  const applyTrigSeqLimPreset = () => {
    setEditingNoteId(null);
    setTitle("Tổng ôn HK1 Toán 11: Lượng giác – CSC/CSN – Mẫu ghép nhóm – Hình không gian – Lim & Liên tục");
    setCustomTopics([
      "Lượng giác & Công thức lượng giác",
      "Cấp số cộng (CSC)",
      "Cấp số nhân (CSN)",
      "Mẫu số liệu ghép nhóm",
      "Đường thẳng & Mặt phẳng không gian",
      "Giới hạn dãy số & hàm số (Lim)",
      "Hàm số liên tục",
    ]);
    setRawNotes(
      "Ôn tập tổng hợp 6 chuyên đề trọng tâm HK1:\n1. Công thức lượng giác (cơ bản, cộng, nhân đôi, hạ bậc, tổng ↔ tích).\n2. Cấp số cộng & Cấp số nhân (uₙ, Sₙ, tính chất 3 số liên tiếp).\n3. Mẫu số liệu ghép nhóm (x̄, Mₑ, Q₁–Q₃, M₀).\n4. Đường thẳng & mặt phẳng trong không gian (giao tuyến, giao điểm, d ∥ (α), (α) ∥ (β)).\n5. Giới hạn Lim (5 dạng vô định) & Hàm số liên tục (xét liên tục tại x₀, tìm m, chứng minh PT có nghiệm)."
    );
    setWeakPoints(
      "Hay nhầm dấu trừ ở cos(a+b) và cos a − cos b; hay quên dấu (−) khi rút √x² lúc x → −∞; nhầm C là tích lũy của nhóm chứa Mₑ; quên kiểm tra đồng phẳng khi cho 2 đường cắt nhau."
    );
    setHomeworkNotes(
      "1. Bật chế độ Che công thức để tự dò lại các công thức Lượng giác, CSC/CSN và Mẫu ghép nhóm.\n2. Lật hết bộ 20 thẻ Flashcard và đánh dấu Đã thuộc.\n3. Làm lại 5 bài tính Lim, 2 bài Hàm số liên tục và 2 bài Hình không gian trong vở."
    );
    setLeftTab("compose");
    notify("Đã điền sẵn mẫu tổng ôn 6 chuyên đề HK1!");
  };

  const toggleLesson = (id: string) => {
    setSelectedLessonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleCustomTopic = (topic: string) => {
    setCustomTopics((prev) =>
      prev.includes(topic) ? prev.filter((x) => x !== topic) : [...prev, topic]
    );
  };

  const handleGenerateAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify("Vui lòng nhập tiêu đề buổi học.");
      return;
    }
    setGenerating(true);
    try {
      if (editingNoteId) {
        // 1. Sinh lại memoryPack từ thông tin cập nhật
        const genRes = await fetch("/api/session-notes/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: studentId || null,
            title: title.trim(),
            sessionDate,
            selectedLessonIds,
            customTopics,
            rawNotes,
            weakPoints,
            homeworkNotes,
          }),
        });
        if (!genRes.ok) {
          notify("Không thể tạo lại Phiếu Ghi Nhớ.");
          return;
        }
        const { memoryPack } = await genRes.json();
        const patchRes = await fetch(`/api/session-notes/${editingNoteId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: studentId || null,
            title: title.trim(),
            sessionDate,
            selectedLessonIds,
            customTopics,
            rawNotes,
            weakPoints,
            homeworkNotes,
            memoryPack,
            status: "READY",
          }),
        });
        if (patchRes.ok) {
          const updated: SessionNoteDTO = await patchRes.json();
          setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
          setSelectedId(updated.id);
          setLeftTab("list");
          notify("Đã cập nhật & tạo lại Phiếu Ghi Nhớ thành công!");
        }
      } else {
        const res = await fetch("/api/session-notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: studentId || null,
            studyRecordId: studyRecordId || null,
            title: title.trim(),
            sessionDate,
            selectedLessonIds,
            customTopics,
            rawNotes,
            weakPoints,
            homeworkNotes,
            autoGenerate: true,
          }),
        });
        if (res.ok) {
          const created: SessionNoteDTO = await res.json();
          setNotes((prev) => [created, ...prev]);
          setSelectedId(created.id);
          setLeftTab("list");
          notify("✨ Đã tạo xong Phiếu Ghi Nhớ! Bạn có thể tải gửi học sinh ngay.");
        } else {
          notify("Không thể tạo Phiếu Ghi Nhớ. Vui lòng thử lại.");
        }
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdatePack = async (updatedPack: StudyMemoryPack) => {
    if (!selectedNote) return;
    const res = await fetch(`/api/session-notes/${selectedNote.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memoryPack: updatedPack }),
    });
    if (res.ok) {
      const updated: SessionNoteDTO = await res.json();
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    }
  };

  const handleMarkSent = async () => {
    if (!selectedNote) return;
    const nextStatus = selectedNote.status === "SENT" ? "READY" : "SENT";
    const res = await fetch(`/api/session-notes/${selectedNote.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated: SessionNoteDTO = await res.json();
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      notify(nextStatus === "SENT" ? "Đã đánh dấu phiếu này đã gửi học sinh." : "Đã chuyển về trạng thái Sẵn sàng.");
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm("Xóa phiếu ghi nhớ này?")) return;
    const res = await fetch(`/api/session-notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      const next = notes.filter((n) => n.id !== id);
      setNotes(next);
      if (selectedId === id) setSelectedId(next[0]?.id ?? "");
      notify("Đã xóa phiếu ghi nhớ.");
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-[12px] bg-[#123b6d] px-4 py-3 text-[13.5px] font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#123b6d]">
            Note Sau Buổi Học & Phiếu Ghi Nhớ
          </h1>
          <p className="mt-0.5 text-[14px] text-slate-600">
            Ghi chú nhanh nhiều chủ đề sau buổi dạy → Tự động biến thành Phiếu Ghi Nhớ có mẹo nhớ, sơ đồ & Flashcard gửi ngay cho học sinh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyTrigSeqLimPreset}
            className="inline-flex items-center gap-1.5 rounded-[12px] border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-[13px] font-semibold text-sky-800 hover:bg-sky-100"
          >
            <Sparkles className="h-4 w-4 text-sky-600" />
            Mẫu tổng ôn 6 chuyên đề HK1
          </button>
          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#123b6d] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
          >
            <Plus className="h-4 w-4" />
            Note buổi học mới
          </button>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Column: Saved List OR Composer */}
        <div className="xl:col-span-4">
          <div className="overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-xs">
            {/* Switch Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 p-1.5">
              <button
                type="button"
                onClick={() => setLeftTab("list")}
                className={cn(
                  "rounded-[10px] py-2 text-[13px] font-semibold transition-colors",
                  leftTab === "list"
                    ? "bg-white text-[#123b6d] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                Phiếu đã tạo ({notes.length})
              </button>
              <button
                type="button"
                onClick={() => setLeftTab("compose")}
                className={cn(
                  "rounded-[10px] py-2 text-[13px] font-semibold transition-colors",
                  leftTab === "compose"
                    ? "bg-white text-[#123b6d] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {editingNoteId ? "Sửa Note & Tạo lại" : "Ghi Note mới"}
              </button>
            </div>

            {leftTab === "list" ? (
              <div className="p-3.5">
                <div className="relative mb-3">
                  <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm theo chủ đề, tên học sinh..."
                    className="w-full rounded-[10px] border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-[13px] focus:border-[#38a3e8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="max-h-[70vh] space-y-2.5 overflow-y-auto pr-1">
                  {filteredNotes.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-slate-200 p-6 text-center text-[13px] text-slate-500">
                      Chưa có phiếu ghi nhớ nào. Bấm &ldquo;Note buổi học mới&rdquo; để bắt đầu!
                    </div>
                  ) : (
                    filteredNotes.map((n) => {
                      const active = selectedNote?.id === n.id;
                      const badge = STATUS_BADGE[n.status] ?? STATUS_BADGE.READY;
                      return (
                        <div
                          key={n.id}
                          onClick={() => setSelectedId(n.id)}
                          className={cn(
                            "cursor-pointer rounded-[14px] border p-3.5 transition-all",
                            active
                              ? "border-[#38a3e8] bg-sky-50/60 shadow-xs"
                              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                          )}
                        >
                          <div className="mb-1.5 flex items-start justify-between gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                                badge.cls
                              )}
                            >
                              {n.status === "SENT" ? (
                                <Send className="h-2.5 w-2.5" />
                              ) : (
                                <Clock className="h-2.5 w-2.5" />
                              )}
                              {badge.label}
                            </span>
                            <span className="text-[11.5px] text-slate-400">{n.sessionDate}</span>
                          </div>
                          <h3 className="line-clamp-2 text-[14px] font-bold text-[#123b6d]">
                            {n.title}
                          </h3>
                          <div className="mt-1.5 flex items-center justify-between text-[12px] text-slate-500">
                            <span>
                              {n.student
                                ? `${n.student.fullName} (${n.student.className})`
                                : "Phiếu ôn tập chung"}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditComposer(n);
                                }}
                                className="rounded p-1 text-slate-400 hover:bg-white hover:text-[#123b6d]"
                                title="Sửa Note & tạo lại phiếu"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteNote(n.id);
                                }}
                                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                title="Xóa phiếu"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateAndSave} className="max-h-[78vh] space-y-3.5 overflow-y-auto p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                      Học sinh (tùy chọn)
                    </label>
                    <select
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
                    >
                      <option value="">— Dùng chung / Cả lớp —</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.className})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                      Ngày học
                    </label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                    Tiêu đề buổi học / Phiếu ghi nhớ *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Ôn tập Lượng giác + CSC/CSN + Tính Lim"
                    className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>

                {/* Quick Topic Chips */}
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-slate-700">
                    Chọn nhanh chuyên đề trọng tâm (có sẵn bộ mẹo nhớ & sơ đồ)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TOPIC_CHIPS.map((topic) => {
                      const active = customTopics.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleCustomTopic(topic)}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                            active
                              ? "border-[#123b6d] bg-[#123b6d] text-white"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          )}
                        >
                          {active ? "✓ " : "+ "}
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Multi-select Lessons from DB */}
                <div>
                  <label className="mb-1 flex items-center justify-between text-[12px] font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-[#38a3e8]" />
                      Hoặc chọn nhiều bài học từ SGK Toán 11 ({selectedLessonIds.length})
                    </span>
                  </label>
                  <input
                    value={lessonSearch}
                    onChange={(e) => setLessonSearch(e.target.value)}
                    placeholder="Lọc nhanh bài học (VD: lượng giác, cấp số, giới hạn...)"
                    className="mb-1.5 w-full rounded-[8px] border border-slate-200 px-2.5 py-1.5 text-[12px]"
                  />
                  <div className="max-h-[140px] space-y-1 overflow-y-auto rounded-[10px] border border-slate-200 bg-slate-50 p-2">
                    {filteredLessons.map((l) => {
                      const checked = selectedLessonIds.includes(l.id);
                      return (
                        <label
                          key={l.id}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 text-[12px]",
                            checked ? "bg-sky-100/70 font-medium text-[#123b6d]" : "hover:bg-white"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleLesson(l.id)}
                            className="h-3.5 w-3.5 accent-[#123b6d]"
                          />
                          <span className="truncate">
                            Ch.{l.chapterRoman} • {l.lessonNumber}: {l.title}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                    Note kiến thức vừa dạy trong buổi
                  </label>
                  <textarea
                    rows={3}
                    value={rawNotes}
                    onChange={(e) => setRawNotes(e.target.value)}
                    placeholder="Ghi ngắn gọn những mảng vừa ôn, công thức vừa nhấn mạnh..."
                    className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-rose-700">
                    Chỗ học sinh còn yếu / hay nhầm (sẽ đưa vào Góc Bẫy Hay Sai)
                  </label>
                  <textarea
                    rows={2}
                    value={weakPoints}
                    onChange={(e) => setWeakPoints(e.target.value)}
                    placeholder="VD: Hay quên dấu trừ khi rút √x² lúc x → −∞; nhầm công thức cos(a+b)..."
                    className="w-full rounded-[10px] border border-rose-200 bg-rose-50/30 px-3 py-2 text-[13px]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                    Bài tập & dặn dò về nhà
                  </label>
                  <textarea
                    rows={2}
                    value={homeworkNotes}
                    onChange={(e) => setHomeworkNotes(e.target.value)}
                    placeholder="VD: Học thuộc 4 nhóm công thức + làm 5 câu lim trong vở..."
                    className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>

                <div className="rounded-[10px] bg-slate-50 px-3 py-2 text-[11.5px] text-slate-500">
                  {geminiConfigured
                    ? "✨ Đã kết nối Gemini AI — hệ thống sẽ kết hợp CSDL Toán 11 + AI để cá nhân hóa phiếu."
                    : "⚡ Đang chạy Smart Engine nội bộ (không cần API key) — tự động kéo công thức SGK, mẹo nhớ & Flashcard."}
                </div>

                <button
                  type="submit"
                  disabled={generating}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#123b6d] py-2.5 text-[14px] font-semibold text-white shadow-sm hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {generating
                    ? "Đang tổng hợp Phiếu Ghi Nhớ..."
                    : editingNoteId
                    ? "Cập nhật & Tạo lại Phiếu Ghi Nhớ"
                    : "Tự động tạo Phiếu Ghi Nhớ"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Live Interactive Preview */}
        <div className="xl:col-span-8">
          {selectedNote ? (
            <MemoryPackPreview
              key={selectedNote.id}
              note={selectedNote}
              onUpdatePack={handleUpdatePack}
              onMarkSent={handleMarkSent}
              onNotify={notify}
            />
          ) : (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[20px] border border-dashed border-slate-300 bg-white p-10 text-center">
              <NotebookPen className="mb-3 h-12 w-12 text-slate-300" />
              <h3 className="text-[17px] font-bold text-[#123b6d]">
                Chưa chọn Phiếu Ghi Nhớ nào
              </h3>
              <p className="mt-1 max-w-md text-[13.5px] text-slate-500">
                Chọn một phiếu ở cột bên trái hoặc bấm &ldquo;Note buổi học mới&rdquo; để tạo bản ghi nhớ gửi học sinh.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
