"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Trash2,
  Clock,
  X,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ScheduleItem {
  id: string;
  title: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  status: string;
  accentColor: string;
  notes: string;
  student: { id: string; fullName: string; className: string };
  lesson: {
    id: string;
    lessonNumber: string;
    title: string;
    chapter: { romanNumber: string };
  } | null;
}

interface ScheduleWorkspaceProps {
  initialSchedules: ScheduleItem[];
  students: Array<{ id: string; fullName: string; className: string }>;
  lessons: Array<{ id: string; lessonNumber: string; title: string; chapterRoman: string }>;
  totalOfficialLessons: number;
  readyOfficialLessons: number;
}

const ACCENT_BG: Record<string, string> = {
  sky: "border-l-[#38a3e8] bg-sky-50/70",
  purple: "border-l-purple-500 bg-purple-50/70",
  amber: "border-l-amber-500 bg-amber-50/70",
  slate: "border-l-slate-400 bg-slate-100/70",
};

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function ScheduleWorkspace({
  initialSchedules,
  students,
  lessons,
  totalOfficialLessons,
  readyOfficialLessons,
}: ScheduleWorkspaceProps) {
  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules);
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("week");
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Form state
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [scheduledDate, setScheduledDate] = useState(() => toDateKey(new Date()));
  const [startTime, setStartTime] = useState("18:00");
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [accentColor, setAccentColor] = useState<"sky" | "purple" | "amber" | "slate">("sky");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const schedulesByDate = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    for (const s of schedules) {
      const key = toDateKey(new Date(s.scheduledDate));
      const list = map.get(key) ?? [];
      list.push(s);
      map.set(key, list);
    }
    return map;
  }, [schedules]);

  // Tính 7 ngày trong tuần chứa anchorDate (Thứ 2 -> Chủ nhật)
  const weekDays = useMemo(() => {
    const d = new Date(anchorDate);
    const dayOfWeek = d.getDay(); // 0 = Sun
    const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    d.setDate(d.getDate() + diffToMon);
    return Array.from({ length: 7 }, (_, i) => {
      const item = new Date(d);
      item.setDate(d.getDate() + i);
      return item;
    });
  }, [anchorDate]);

  // Tính lưới lịch tháng (Thứ 2 -> Chủ nhật)
  const monthDays = useMemo(() => {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const startDate = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 35 }, (_, i) => {
      const cell = new Date(startDate);
      cell.setDate(startDate.getDate() + i);
      return cell;
    });
  }, [anchorDate]);

  const shiftAnchor = (dir: -1 | 1) => {
    const next = new Date(anchorDate);
    if (viewMode === "day") next.setDate(next.getDate() + dir);
    else if (viewMode === "week") next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setAnchorDate(next);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    setSaving(true);
    try {
      const chosenLesson = lessons.find((l) => l.id === lessonId);
      const finalTitle =
        title.trim() ||
        (chosenLesson
          ? `${chosenLesson.lessonNumber}: ${chosenLesson.title}`
          : "Buổi học Toán 11");

      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          lessonId: lessonId || null,
          title: finalTitle,
          scheduledDate,
          startTime,
          durationMinutes: Number(durationMinutes) || 90,
          accentColor,
          notes: notes.trim(),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setSchedules((prev) => [...prev, created]);
        setModalOpen(false);
        setTitle("");
        setNotes("");
        notify("Đã thêm buổi dạy mới vào lịch.");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: ScheduleItem) => {
    const nextStatus = item.status === "COMPLETED" ? "UPCOMING" : "COMPLETED";
    setSchedules((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, status: nextStatus } : s))
    );
    await fetch(`/api/schedules/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa buổi dạy này khỏi lịch?")) return;
    const res = await fetch(`/api/schedules/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSchedules((prev) => prev.filter((s) => s.id !== id));
      notify("Đã xóa buổi dạy.");
    }
  };

  const completedCount = schedules.filter((s) => s.status === "COMPLETED").length;
  const upcomingCount = schedules.filter((s) => s.status === "UPCOMING").length;
  const weekdayLabels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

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
            <span className="font-medium text-slate-700">Lịch dạy & kế hoạch</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Lịch dạy & Kế hoạch giảng dạy
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Quản lý lịch dạy theo ngày, tuần, tháng và theo dõi tiến độ hoàn thành chương trình Toán 11.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm buổi dạy</span>
        </button>
      </header>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="tutor-card flex items-center justify-between p-4">
          <div>
            <p className="text-[12px] font-medium text-slate-500">Buổi sắp diễn ra</p>
            <p className="mt-0.5 text-[24px] font-bold text-[#123b6d]">{upcomingCount}</p>
          </div>
          <CalendarDays className="h-6 w-6 text-[#38a3e8]" />
        </div>
        <div className="tutor-card flex items-center justify-between p-4">
          <div>
            <p className="text-[12px] font-medium text-slate-500">Buổi đã hoàn thành</p>
            <p className="mt-0.5 text-[24px] font-bold text-emerald-700">{completedCount}</p>
          </div>
          <CheckCircle2 className="h-6 w-6 text-emerald-500" />
        </div>
        <div className="tutor-card flex items-center justify-between p-4">
          <div>
            <p className="text-[12px] font-medium text-slate-500">Tiến độ chương trình Toán 11</p>
            <p className="mt-0.5 text-[24px] font-bold text-[#0284c7]">
              {readyOfficialLessons}/{totalOfficialLessons} bài
            </p>
          </div>
          <BookOpen className="h-6 w-6 text-[#123b6d]" />
        </div>
      </section>

      {/* Toolbar chuyển đổi Ngày / Tuần / Tháng */}
      <div className="tutor-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftAnchor(-1)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Khoảng trước"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(new Date())}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={() => shiftAnchor(1)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Khoảng sau"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-2 text-[15px] font-bold text-[#123b6d]">
            Tháng {anchorDate.getMonth() + 1}, {anchorDate.getFullYear()}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "day", label: "Ngày" },
              { id: "week", label: "Tuần" },
              { id: "month", label: "Tháng" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition",
                viewMode === m.id
                  ? "bg-[#123b6d] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* CHẾ ĐỘ XEM NGÀY */}
      {viewMode === "day" && (
        <section className="tutor-card p-6">
          <h2 className="mb-4 text-[17px] font-bold text-slate-900">
            Lịch dạy ngày {anchorDate.toLocaleDateString("vi-VN")}
          </h2>
          {(schedulesByDate.get(toDateKey(anchorDate)) ?? []).length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Không có buổi dạy nào trong ngày này.
            </p>
          ) : (
            <div className="space-y-3">
              {(schedulesByDate.get(toDateKey(anchorDate)) ?? []).map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl border-l-4 p-4 sm:flex-row sm:items-center sm:justify-between",
                    ACCENT_BG[item.accentColor] ?? ACCENT_BG.sky
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#123b6d]">{item.startTime}</span>
                      <span className="text-[12px] text-slate-500">
                        ({item.durationMinutes} phút)
                      </span>
                      <span className="font-bold text-slate-900">
                        {item.student.fullName} · {item.student.className}
                      </span>
                    </div>
                    <p className="mt-1 text-[14px] text-slate-700">{item.title}</p>
                    {item.notes && (
                      <p className="mt-0.5 text-[12px] text-slate-500">{item.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(item)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-[12px] font-semibold",
                        item.status === "COMPLETED"
                          ? "bg-emerald-600 text-white"
                          : "bg-white text-slate-700 shadow-2xs hover:bg-slate-50"
                      )}
                    >
                      {item.status === "COMPLETED" ? "Đã hoàn thành" : "Đánh dấu xong"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* CHẾ ĐỘ XEM TUẦN */}
      {viewMode === "week" && (
        <section className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDays.map((day, idx) => {
            const key = toDateKey(day);
            const isToday = key === toDateKey(new Date());
            const dayItems = schedulesByDate.get(key) ?? [];

            return (
              <div
                key={key}
                className={cn(
                  "tutor-card flex min-h-[240px] flex-col p-3",
                  isToday && "border-[#38a3e8] ring-1 ring-[#38a3e8]"
                )}
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[12px] font-bold text-slate-500">
                    {weekdayLabels[idx]}
                  </span>
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold",
                      isToday ? "bg-[#123b6d] text-white" : "text-slate-800"
                    )}
                  >
                    {day.getDate()}
                  </span>
                </div>

                <div className="flex-1 space-y-2">
                  {dayItems.length === 0 ? (
                    <p className="pt-6 text-center text-[11.5px] text-slate-400">Trống</p>
                  ) : (
                    dayItems.map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          "rounded-lg border-l-3 p-2 text-[12px]",
                          ACCENT_BG[item.accentColor] ?? ACCENT_BG.sky,
                          item.status === "COMPLETED" && "opacity-65 line-through"
                        )}
                      >
                        <div className="flex items-center justify-between font-bold text-[#123b6d]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.startTime}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStatus(item)}
                            title="Đổi trạng thái"
                            className="text-[10px] text-emerald-700 hover:underline"
                          >
                            {item.status === "COMPLETED" ? "Xong" : "✓"}
                          </button>
                        </div>
                        <p className="mt-0.5 font-semibold text-slate-900">
                          {item.student.fullName}
                        </p>
                        <p className="line-clamp-2 text-[11px] text-slate-600">{item.title}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* CHẾ ĐỘ XEM THÁNG */}
      {viewMode === "month" && (
        <section className="tutor-card overflow-hidden p-4">
          <div className="mb-2 grid grid-cols-7 text-center text-[12px] font-bold text-slate-500">
            {weekdayLabels.map((w) => (
              <div key={w} className="py-1.5">
                {w}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthDays.map((cell) => {
              const key = toDateKey(cell);
              const inMonth = cell.getMonth() === anchorDate.getMonth();
              const isToday = key === toDateKey(new Date());
              const list = schedulesByDate.get(key) ?? [];

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setAnchorDate(cell);
                    setViewMode("day");
                  }}
                  className={cn(
                    "flex min-h-[84px] flex-col rounded-xl border p-2 text-left transition hover:border-[#38a3e8]",
                    inMonth ? "border-slate-100 bg-white" : "border-transparent bg-slate-50/70 opacity-50",
                    isToday && "border-[#123b6d] bg-[#eef3f9]/50"
                  )}
                >
                  <span
                    className={cn(
                      "text-[12px] font-bold",
                      isToday ? "text-[#123b6d]" : "text-slate-700"
                    )}
                  >
                    {cell.getDate()}
                  </span>
                  <div className="mt-1 space-y-1">
                    {list.slice(0, 2).map((s) => (
                      <div
                        key={s.id}
                        className="truncate rounded bg-[#38a3e8]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#123b6d]"
                      >
                        {s.startTime} {s.student.fullName.split(" ").pop()}
                      </div>
                    ))}
                    {list.length > 2 && (
                      <span className="text-[10px] font-bold text-slate-400">
                        +{list.length - 2} buổi
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Modal thêm buổi dạy */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#123b6d]">Thêm buổi dạy mới</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Học sinh *
                </label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                >
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName} · {st.className}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Bài học dự kiến
                </label>
                <select
                  value={lessonId}
                  onChange={(e) => setLessonId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                >
                  <option value="">— Tự nhập nội dung —</option>
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      Ch.{l.chapterRoman} · {l.lessonNumber}. {l.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Tiêu đề buổi dạy (để trống tự lấy tên bài học)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Ôn tập kiểm tra giữa HK1"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Ngày dạy
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Giờ bắt đầu
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Phút
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-[13px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Màu phân loại
                  </label>
                  <select
                    value={accentColor}
                    onChange={(e) =>
                      setAccentColor(e.target.value as "sky" | "purple" | "amber" | "slate")
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  >
                    <option value="sky">Xanh dương (Bài mới)</option>
                    <option value="purple">Tím (Ôn tập)</option>
                    <option value="amber">Vàng cam (Kiểm tra)</option>
                    <option value="slate">Xám (Bổ trợ)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Ghi chú chuẩn bị
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu lịch dạy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
