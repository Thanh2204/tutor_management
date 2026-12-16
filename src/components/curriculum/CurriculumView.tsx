"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  BookOpen,
  CheckCircle2,
  Clock3,
  CircleDashed,
  X,
  Sparkles,
  FileText,
  HelpCircle,
} from "lucide-react";
import { cn, LESSON_KIND_LABELS, LESSON_STATUS_LABELS } from "@/lib/utils";

export interface CurriculumLessonItem {
  id: string;
  code: string;
  lessonNumber: string;
  title: string;
  summary: string;
  isOfficial: boolean;
  lessonKind: string;
  status: string;
  estimatedPeriods: number;
  _count: {
    knowledgeContents: number;
    mathTypes: number;
    questions: number;
  };
}

export interface CurriculumChapterItem {
  id: string;
  code: string;
  romanNumber: string;
  title: string;
  description: string;
  isOfficial: boolean;
  category: string;
  lessons: CurriculumLessonItem[];
}

export interface CurriculumSemesterItem {
  id: string;
  code: string;
  name: string;
  volumeName: string;
  subtitle: string;
  chapters: CurriculumChapterItem[];
}

interface CurriculumViewProps {
  semesters: CurriculumSemesterItem[];
}

export function CurriculumView({ semesters: initialSemesters }: CurriculumViewProps) {
  const router = useRouter();
  const [semesters, setSemesters] = useState(initialSemesters);
  const [activeSemester, setActiveSemester] = useState<string>("ALL");
  const [kindFilter, setKindFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  // Form state cho "+ Thêm chuyên đề bổ trợ"
  const allChapters = useMemo(
    () =>
      semesters.flatMap((s) =>
        s.chapters.map((c) => ({
          id: c.id,
          label: `${s.name} — Chương ${c.romanNumber}: ${c.title}`,
          isSupplementary: !c.isOfficial,
        }))
      ),
    [semesters]
  );

  const defaultSupChapter =
    allChapters.find((c) => c.isSupplementary)?.id ?? allChapters[0]?.id ?? "";

  const [formChapterId, setFormChapterId] = useState(defaultSupChapter);
  const [formNumber, setFormNumber] = useState("CĐ 4");
  const [formTitle, setFormTitle] = useState("");
  const [formSummary, setFormSummary] = useState("");
  const [formPeriods, setFormPeriods] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Thống kê tiến độ biên soạn (khớp Figma Screen 2)
  const progress = useMemo(() => {
    const allOfficial = semesters.flatMap((s) =>
      s.chapters.flatMap((c) => c.lessons.filter((l) => l.lessonKind === "OFFICIAL"))
    );
    const readyTotal = allOfficial.filter((l) => l.status === "READY").length;
    const totalCount = allOfficial.length || 1;
    const percent = Math.round((readyTotal / totalCount) * 100);

    const perSemester = semesters.map((s) => {
      const list = s.chapters.flatMap((c) =>
        c.lessons.filter((l) => l.lessonKind === "OFFICIAL")
      );
      const ready = list.filter((l) => l.status === "READY").length;
      return {
        id: s.id,
        name: s.name,
        ready,
        total: list.length,
        percent: list.length ? Math.round((ready / list.length) * 100) : 0,
      };
    });

    const priorityLessons = semesters
      .flatMap((s) =>
        s.chapters.flatMap((c) =>
          c.lessons
            .filter((l) => l.status !== "READY")
            .map((l) => ({ ...l, chapterRoman: c.romanNumber, semesterName: s.name }))
        )
      )
      .slice(0, 3);

    return {
      readyTotal,
      totalCount: allOfficial.length,
      percent,
      perSemester,
      priorityLessons,
    };
  }, [semesters]);

  const filteredSemesters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return semesters
      .filter((s) => activeSemester === "ALL" || s.code === activeSemester)
      .map((s) => ({
        ...s,
        chapters: s.chapters
          .map((c) => ({
            ...c,
            lessons: c.lessons.filter((l) => {
              const matchesKind = kindFilter === "ALL" || l.lessonKind === kindFilter;
              const matchesSearch =
                !q ||
                l.title.toLowerCase().includes(q) ||
                l.lessonNumber.toLowerCase().includes(q) ||
                l.code.toLowerCase().includes(q) ||
                c.title.toLowerCase().includes(q);
              return matchesKind && matchesSearch;
            }),
          }))
          .filter((c) => c.lessons.length > 0),
      }))
      .filter((s) => s.chapters.length > 0);
  }, [semesters, activeSemester, kindFilter, search]);

  const handleCreateSupplementary = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!formTitle.trim()) {
      setFormError("Vui lòng nhập tên chuyên đề hoặc bài học bổ trợ.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/curriculum/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: formChapterId,
          lessonNumber: formNumber.trim() || "Bổ trợ",
          title: formTitle.trim(),
          summary: formSummary.trim(),
          lessonKind: "SUPPLEMENTARY",
          estimatedPeriods: Number(formPeriods) || 2,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Không thể thêm chuyên đề.");
        return;
      }

      // Cập nhật state ngay lập tức
      setSemesters((prev) =>
        prev.map((sem) => ({
          ...sem,
          chapters: sem.chapters.map((ch) =>
            ch.id === formChapterId
              ? { ...ch, lessons: [...ch.lessons, data] }
              : ch
          ),
        }))
      );
      setModalOpen(false);
      setFormTitle("");
      setFormSummary("");
      router.refresh();
    } catch {
      setFormError("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  // SVG Ring params
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress.percent / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Header — khớp Figma Screen 2 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-slate-500">
            <Link href="/" className="hover:text-[#123b6d]">
              Tổng quan
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Chương trình Toán 11</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-[#0f172a]">
            Chương trình Toán 11
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            SGK Kết nối tri thức với cuộc sống (Tập 1 & Tập 2) · Cấu trúc học kỳ, chương và bài học.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#123b6d] px-4 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#0e2f58]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm chuyên đề bổ trợ</span>
        </button>
      </header>

      {/* Bộ lọc học kỳ, loại nội dung và tìm kiếm */}
      <div className="tutor-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: "Cả năm (Tập 1 & 2)" },
            { key: "T11-HK1", label: "Học kỳ I (Tập 1)" },
            { key: "T11-HK2", label: "Học kỳ II (Tập 2)" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSemester(tab.key)}
              className={cn(
                "inline-flex h-9 items-center rounded-[10px] px-3.5 text-[13px] font-semibold transition",
                activeSemester === tab.key
                  ? "bg-[#123b6d] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              )}
            >
              {tab.label}
            </button>
          ))}

          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="h-9 rounded-[10px] border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-[#38a3e8]"
            aria-label="Lọc loại nội dung"
          >
            <option value="ALL">Tất cả loại nội dung</option>
            <option value="OFFICIAL">SGK Chính thức</option>
            <option value="CHAPTER_REVIEW">Ôn tập chương / cuối năm</option>
            <option value="EXPERIENCE">Hoạt động trải nghiệm</option>
            <option value="SUPPLEMENTARY">Chuyên đề bổ trợ</option>
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm bài học, chương, mã bài..."
            className="h-9 w-full rounded-[10px] border border-slate-200 bg-[#f7f9fc] pr-3 pl-9 text-[13px] text-slate-800 outline-none focus:border-[#38a3e8] focus:bg-white"
          />
        </div>
      </div>

      {/* Main 2-column grid (khớp Figma Screen 2) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        {/* Cột trái: Học kỳ -> Chương -> Bài học */}
        <div className="space-y-6 xl:col-span-3">
          {filteredSemesters.length === 0 ? (
            <div className="tutor-card p-10 text-center">
              <p className="text-sm text-slate-500">
                Không có bài học nào khớp với bộ lọc hiện tại.
              </p>
            </div>
          ) : (
            filteredSemesters.map((semester) => {
              const lessonCount = semester.chapters.reduce(
                (acc, ch) => acc + ch.lessons.length,
                0
              );

              return (
                <section key={semester.id} className="tutor-card overflow-hidden">
                  {/* Semester header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-[19px] font-bold text-slate-900">
                          {semester.name}
                        </h2>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[12px] font-semibold text-slate-600">
                          {semester.volumeName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[13px] text-slate-500">{semester.subtitle}</p>
                    </div>
                    <span className="rounded-full bg-[#eef3f9] px-3.5 py-1.5 text-[12px] font-bold text-[#123b6d]">
                      {lessonCount} mục bài học
                    </span>
                  </div>

                  {/* Chapters list */}
                  <div className="divide-y divide-slate-100">
                    {semester.chapters.map((chapter) => {
                      const readyInChapter = chapter.lessons.filter(
                        (l) => l.status === "READY"
                      ).length;
                      const isInProgress =
                        readyInChapter > 0 && readyInChapter < chapter.lessons.length;

                      return (
                        <div key={chapter.id} className="p-6">
                          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3.5">
                              <div
                                className={cn(
                                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-[14px] font-bold",
                                  chapter.isOfficial
                                    ? "bg-[#eef3f9] text-[#123b6d]"
                                    : "bg-purple-50 text-purple-700"
                                )}
                              >
                                {chapter.romanNumber}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-[16px] font-bold text-slate-900">
                                    {chapter.title}
                                  </h3>
                                  {!chapter.isOfficial && (
                                    <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
                                      Bổ trợ / Tự chọn
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[13px] text-slate-500">
                                  {chapter.description}
                                </p>
                              </div>
                            </div>

                            <span
                              className={cn(
                                "shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold",
                                isInProgress
                                  ? "bg-[#38a3e8] text-white"
                                  : readyInChapter === chapter.lessons.length &&
                                    chapter.lessons.length > 0
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-[#eef3f9] text-[#123b6d]"
                              )}
                            >
                              {chapter.lessons.length} bài
                              {isInProgress ? " · Đang soạn" : ""}
                            </span>
                          </div>

                          {/* 2-column lesson grid — khớp Figma */}
                          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                            {chapter.lessons.map((lesson) => {
                              const statusInfo =
                                LESSON_STATUS_LABELS[lesson.status] ??
                                LESSON_STATUS_LABELS.NOT_STARTED;
                              const kindInfo = LESSON_KIND_LABELS[lesson.lessonKind];

                              return (
                                <Link
                                  key={lesson.id}
                                  href={`/chuong-trinh/${lesson.id}`}
                                  className="group flex flex-col justify-between rounded-[12px] bg-[#eef3f9]/85 px-4 py-3.5 transition hover:bg-[#e3edf7] hover:ring-1 hover:ring-[#38a3e8]/40"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-[14px] leading-snug text-slate-800 group-hover:text-[#123b6d]">
                                      <span className="font-bold text-slate-900">
                                        {lesson.lessonNumber}.
                                      </span>{" "}
                                      {lesson.title}
                                    </p>
                                    {lesson.status === "READY" ? (
                                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                    ) : lesson.status === "DRAFT" ? (
                                      <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                                    ) : (
                                      <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                    )}
                                  </div>

                                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono font-medium text-slate-500">
                                        {lesson.code}
                                      </span>
                                      {lesson.lessonKind !== "OFFICIAL" && kindInfo && (
                                        <span className="rounded bg-white/80 px-1.5 py-0.5 font-medium text-purple-700">
                                          {kindInfo.label}
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                      {lesson._count.mathTypes > 0 && (
                                        <span className="inline-flex items-center gap-1 text-slate-600">
                                          <FileText className="h-3 w-3 text-[#38a3e8]" />
                                          {lesson._count.mathTypes} dạng
                                        </span>
                                      )}
                                      {lesson._count.questions > 0 && (
                                        <span className="inline-flex items-center gap-1 text-slate-600">
                                          <HelpCircle className="h-3 w-3 text-[#123b6d]" />
                                          {lesson._count.questions} câu
                                        </span>
                                      )}
                                      <span
                                        className={cn(
                                          "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                                          statusInfo.badgeClass
                                        )}
                                      >
                                        {statusInfo.label}
                                      </span>
                                    </div>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>

        {/* Cột phải: Tiến độ biên soạn — khớp Figma Screen 2 */}
        <aside className="space-y-5">
          <div className="tutor-card sticky top-6 p-6">
            <h2 className="text-[17px] font-bold text-slate-900">Tiến độ biên soạn</h2>

            {/* Circular Progress Ring */}
            <div className="my-6 flex justify-center">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#e8f1fb"
                    strokeWidth="9"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#38a3e8"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[22px] font-bold text-[#123b6d]">
                    {progress.percent}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {progress.readyTotal}/{progress.totalCount} bài SGK
                  </span>
                </div>
              </div>
            </div>

            {/* Progress bars HK1 / HK2 */}
            <div className="space-y-4">
              {progress.perSemester.map((sem) => (
                <div key={sem.id}>
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-slate-600">{sem.name}</span>
                    <span className="font-bold text-slate-900">
                      {sem.ready}/{sem.total}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#38a3e8] transition-all"
                      style={{ width: `${sem.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Bài cần ưu tiên */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="mb-3 text-[13px] font-bold text-slate-800">Bài cần ưu tiên</h3>
              <div className="space-y-2.5">
                {progress.priorityLessons.map((item) => (
                  <Link
                    key={item.id}
                    href={`/chuong-trinh/${item.id}`}
                    className="block rounded-[12px] bg-[#f3e8ff] p-3.5 transition hover:bg-purple-100/90"
                  >
                    <p className="text-[13px] font-bold text-purple-900">
                      {item.lessonNumber} · {item.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-purple-700/90">
                      {item.status === "DRAFT"
                        ? "Đang soạn — cần bổ sung ví dụ"
                        : "Chưa khởi tạo nội dung bài giảng"}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[12px] bg-[#eef3f9] p-3.5 text-[12px] text-slate-600">
              <div className="flex items-center gap-2 font-semibold text-[#123b6d]">
                <BookOpen className="h-4 w-4 text-[#38a3e8]" />
                <span>Chuẩn SGK KNTT</span>
              </div>
              <p className="mt-1 leading-relaxed">
                Đầy đủ 9 chương, 33 bài học chính thức, 9 bài ôn tập chương & 4 hoạt động trải
                nghiệm (Tập 1 & Tập 2).
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal thêm chuyên đề bổ trợ */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#38a3e8]" />
                <h2 className="text-[18px] font-bold text-slate-900">
                  Thêm chuyên đề bổ trợ
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSupplementary} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                  Thuộc chương / nhóm
                </label>
                <select
                  value={formChapterId}
                  onChange={(e) => setFormChapterId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:border-[#38a3e8]"
                >
                  {allChapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                    Ký hiệu bài
                  </label>
                  <input
                    type="text"
                    value={formNumber}
                    onChange={(e) => setFormNumber(e.target.value)}
                    placeholder="CĐ 4"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                    Số tiết dự kiến
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={formPeriods}
                    onChange={(e) => setFormPeriods(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:border-[#38a3e8]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                  Tên chuyên đề / bài học bổ trợ *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ví dụ: Bất đẳng thức Cauchy và ứng dụng tìm GTLN, GTNN"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:border-[#38a3e8]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                  Mô tả tóm tắt
                </label>
                <textarea
                  rows={3}
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  placeholder="Nội dung trọng tâm và đối tượng học sinh áp dụng..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[14px] outline-none focus:border-[#38a3e8]"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
                >
                  {submitting ? "Đang lưu..." : "Lưu chuyên đề"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
