"use client";

import React from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  Users,
  BookOpen,
  HelpCircle,
  FileCheck2,
  AlertCircle,
  FileText,
  BarChart3,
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
import { useAppShell } from "@/components/layout/AppShell";

export interface DashboardData {
  dateLabel: string;
  tutorName: string;
  stats: {
    studentCount: number;
    readyLessonsCount: number;
    totalOfficialLessons: number;
    remainingLessonsCount: number;
    questionCount: number;
    verifiedQuestionCount: number;
    examCount: number;
    exerciseSetCount: number;
  };
  schedules: Array<{
    id: string;
    title: string;
    startTime: string;
    durationMinutes: number;
    accentColor: string;
    student: { fullName: string; className: string };
    lesson: { id: string; lessonNumber: string; title: string } | null;
  }>;
  attentionStudents: Array<{
    id: string;
    fullName: string;
    className: string;
    attentionTag: string;
    attentionNote: string;
  }>;
  upcomingPrepLessons: Array<{
    id: string;
    lessonNumber: string;
    title: string;
    status: string;
    semesterName: string;
    chapterRoman: string;
  }>;
  draftExerciseSets: Array<{
    id: string;
    title: string;
    estimatedMinutes: number;
    questionCount: number;
  }>;
  chapterScores: Array<{
    chapter: string;
    avgScore: number;
  }>;
}

const ACCENT_BAR: Record<string, string> = {
  sky: "bg-[#38a3e8]",
  purple: "bg-purple-400",
  amber: "bg-amber-400",
  slate: "bg-slate-400",
};

export function DashboardClient({ data }: { data: DashboardData }) {
  const { openSearch } = useAppShell();

  return (
    <div className="space-y-6">
      {/* Header — khớp Figma Screen 1 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-slate-500">{data.dateLabel}</p>
          <h1 className="mt-0.5 text-[28px] font-bold tracking-tight text-[#0f172a]">
            Chào buổi sáng, {data.tutorName}
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Mọi thứ đã sẵn sàng cho các buổi dạy Toán 11 hôm nay.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-slate-200 bg-white px-4 text-[14px] font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Search className="h-4 w-4 text-slate-500" />
            <span>Tìm nhanh</span>
            <kbd className="ml-1 hidden rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 sm:inline">
              Ctrl K
            </kbd>
          </button>

          <Link
            href="/ai-assistant"
            className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#123b6d] px-4 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#0e2f58]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Hỏi AI</span>
          </Link>
        </div>
      </header>

      {/* 4 KPI Cards — khớp Figma */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/hoc-sinh" className="tutor-card p-5 transition hover:border-sky-200">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500">
              Học sinh đang theo dõi
            </span>
            <Users className="h-5 w-5 text-[#38a3e8]" />
          </div>
          <p className="mt-3 text-[34px] font-bold tracking-tight text-slate-900">
            {data.stats.studentCount}
          </p>
          <p className="mt-1 text-[12px] font-medium text-[#0284c7]">
            {data.attentionStudents.length} học sinh cần lưu ý
          </p>
        </Link>

        <Link href="/chuong-trinh" className="tutor-card p-5 transition hover:border-sky-200">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500">
              Bài giảng đã soạn
            </span>
            <BookOpen className="h-5 w-5 text-[#38a3e8]" />
          </div>
          <p className="mt-3 text-[34px] font-bold tracking-tight text-slate-900">
            {data.stats.readyLessonsCount}
            <span className="ml-1 text-[16px] font-normal text-slate-400">
              /{data.stats.totalOfficialLessons}
            </span>
          </p>
          <p className="mt-1 text-[12px] text-slate-500">
            Còn {data.stats.remainingLessonsCount} bài SGK cần hoàn thiện
          </p>
        </Link>

        <Link href="/ngan-hang-bai-tap" className="tutor-card p-5 transition hover:border-sky-200">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500">
              Câu hỏi trong kho
            </span>
            <HelpCircle className="h-5 w-5 text-[#38a3e8]" />
          </div>
          <p className="mt-3 text-[34px] font-bold tracking-tight text-slate-900">
            {data.stats.questionCount}
          </p>
          <p className="mt-1 text-[12px] font-medium text-[#0284c7]">
            {data.stats.verifiedQuestionCount} câu đã kiểm duyệt đáp án
          </p>
        </Link>

        <Link href="/de-thi" className="tutor-card p-5 transition hover:border-sky-200">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500">
              Đề thi & Bộ luyện tập
            </span>
            <FileCheck2 className="h-5 w-5 text-[#38a3e8]" />
          </div>
          <p className="mt-3 text-[34px] font-bold tracking-tight text-slate-900">
            {data.stats.examCount + data.stats.exerciseSetCount}
          </p>
          <p className="mt-1 text-[12px] text-slate-500">
            {data.stats.examCount} đề kiểm tra · {data.stats.exerciseSetCount} bộ luyện tập
          </p>
        </Link>
      </section>

      {/* Row 2: Lịch dạy hôm nay (2/3) + Cần theo dõi (1/3) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="tutor-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-slate-900">Lịch dạy hôm nay</h2>
              <p className="text-[13px] text-slate-500">
                {data.schedules.length} buổi học đã lên kế hoạch
              </p>
            </div>
            <Link
              href="/lich-day"
              className="text-[13px] font-semibold text-[#123b6d] hover:text-[#38a3e8]"
            >
              Xem lịch đầy đủ
            </Link>
          </div>

          <div className="space-y-3">
            {data.schedules.length === 0 ? (
              <p className="rounded-xl bg-[#eef3f9] p-5 text-center text-sm text-slate-500">
                Chưa có lịch dạy nào trong hôm nay.
              </p>
            ) : (
              data.schedules.map((item) => (
                <div
                  key={item.id}
                  className="tutor-tile flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-12 shrink-0 text-[14px] font-bold text-[#123b6d]">
                      {item.startTime}
                    </span>
                    <div
                      className={`h-9 w-1 shrink-0 rounded-full ${
                        ACCENT_BAR[item.accentColor] ?? "bg-[#38a3e8]"
                      }`}
                    />
                    <div>
                      <p className="text-[14px] font-bold text-slate-900">
                        {item.student.fullName} · {item.student.className}
                      </p>
                      <p className="text-[13px] text-[#123b6d]/80">{item.title}</p>
                    </div>
                  </div>

                  <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-slate-700 shadow-2xs">
                    {item.durationMinutes} phút
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Cần theo dõi */}
        <div className="tutor-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-slate-900">Cần theo dõi</h2>
            <AlertCircle className="h-5 w-5 text-rose-500" />
          </div>

          <div className="divide-y divide-slate-100">
            {data.attentionStudents.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Tất cả học sinh đang tiến bộ ổn định.
              </p>
            ) : (
              data.attentionStudents.map((st, idx) => (
                <div key={st.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href="/hoc-sinh"
                      className="text-[14px] font-bold text-slate-900 hover:text-[#123b6d]"
                    >
                      {st.fullName}
                    </Link>
                    {st.attentionTag && (
                      <span
                        className={`text-[12px] font-semibold ${
                          idx === 0
                            ? "text-rose-600"
                            : idx === 1
                            ? "text-[#123b6d]"
                            : "text-[#0284c7]"
                        }`}
                      >
                        {st.attentionTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-slate-500">
                    {st.attentionNote || `Lớp ${st.className}`}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Row 3: Chuẩn bị tiếp theo + AI Teaching Assistant CTA (khớp Figma) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="tutor-card p-6">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-slate-900">Chuẩn bị tiếp theo</h2>
              <p className="text-[13px] text-slate-500">Theo tiến độ chương trình Toán 11</p>
            </div>
            <Link
              href="/chuong-trinh"
              className="text-[13px] font-semibold text-[#123b6d] hover:text-[#38a3e8]"
            >
              Mở chương trình
            </Link>
          </div>

          <div className="space-y-3">
            {data.upcomingPrepLessons.slice(0, 2).map((ls) => (
              <Link
                key={ls.id}
                href={`/chuong-trinh/${ls.id}`}
                className="flex items-center justify-between gap-3 rounded-xl p-2.5 transition hover:bg-slate-50"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3f9] text-[#123b6d]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-slate-900">
                      {ls.lessonNumber}. {ls.title}
                    </p>
                    <p className="text-[12px] text-slate-500">
                      {ls.semesterName} · Chương {ls.chapterRoman}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#f3e8ff] px-3 py-1 text-[12px] font-semibold text-purple-700">
                  {ls.status === "DRAFT" ? "Soạn lý thuyết" : "Chưa soạn"}
                </span>
              </Link>
            ))}

            {data.draftExerciseSets.slice(0, 1).map((set) => (
              <Link
                key={set.id}
                href="/luyen-tap"
                className="flex items-center justify-between gap-3 rounded-xl p-2.5 transition hover:bg-slate-50"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3f9] text-[#123b6d]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-slate-900">{set.title}</p>
                    <p className="text-[12px] text-slate-500">
                      {set.questionCount} câu · {set.estimatedMinutes} phút
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[12px] font-semibold text-slate-600">
                  Rà soát
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Navy AI CTA Card — khớp Figma */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[16px] bg-[#123b6d] p-6 text-white shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[13px] font-medium text-sky-200/90">Trợ lý giảng dạy</p>
              <h2 className="mt-1 text-[22px] font-bold tracking-tight">
                Cần một giáo án nhanh?
              </h2>
              <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/80">
                Tạo khung dạy học cho bài tiếp theo theo đúng SGK Kết nối tri thức, kèm mục tiêu,
                công thức KaTeX và ví dụ minh họa để gia sư duyệt.
              </p>
            </div>
            <Sparkles className="h-7 w-7 shrink-0 text-[#38a3e8]" />
          </div>

          <div className="mt-6">
            <Link
              href="/ai-assistant"
              className="inline-flex items-center rounded-[12px] bg-white px-5 py-2.5 text-[14px] font-bold text-[#123b6d] shadow-sm transition hover:bg-sky-50"
            >
              Mở AI Teaching Assistant
            </Link>
          </div>
        </div>
      </section>

      {/* Row 4: Biểu đồ kết quả theo chương (Recharts) */}
      {data.chapterScores.length > 0 && (
        <section className="tutor-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="h-5 w-5 text-[#38a3e8]" />
              <div>
                <h2 className="text-[16px] font-bold text-slate-900">
                  Điểm trung bình học sinh theo từng chương
                </h2>
                <p className="text-[12px] text-slate-500">
                  Tổng hợp tự động từ các bài kiểm tra đã chấm
                </p>
              </div>
            </div>
            <Link
              href="/hoc-sinh"
              className="text-[13px] font-semibold text-[#123b6d] hover:text-[#38a3e8]"
            >
              Xem chi tiết năng lực
            </Link>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.chapterScores} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="chapter" tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => [`${value} điểm`, "Trung bình"]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(18,59,109,0.08)",
                  }}
                />
                <Bar dataKey="avgScore" fill="#38a3e8" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
