"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, BookOpen, Users, HelpCircle, X, ArrowRight } from "lucide-react";

interface SearchResult {
  lessons: Array<{ id: string; code: string; lessonNumber: string; title: string; chapterTitle: string }>;
  students: Array<{ id: string; fullName: string; className: string; currentLevel: string }>;
  questions: Array<{ id: string; code: string; content: string; difficulty: string }>;
}

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult>({
    lessons: [],
    students: [],
    questions: [],
  });

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/45 px-4 pt-20 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài học Toán 11, mã bài (vd: B06), học sinh, câu hỏi..."
            className="w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {loading && (
            <p className="py-6 text-center text-sm text-slate-500">Đang tìm kiếm...</p>
          )}

          {!loading &&
            results.lessons.length === 0 &&
            results.students.length === 0 &&
            results.questions.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                Không tìm thấy kết quả phù hợp cho &ldquo;{query}&rdquo;.
              </p>
            )}

          {!loading && results.lessons.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 px-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Bài học Toán 11
              </p>
              <div className="space-y-1">
                {results.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => navigate(`/chuong-trinh/${lesson.id}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-[#eef3f9]"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-4 w-4 shrink-0 text-[#38a3e8]" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {lesson.lessonNumber}. {lesson.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {lesson.code} • {lesson.chapterTitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && results.students.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 px-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Học sinh
              </p>
              <div className="space-y-1">
                {results.students.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => navigate(`/hoc-sinh`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-[#eef3f9]"
                  >
                    <div className="flex items-center gap-3">
                      <Users className="h-4 w-4 shrink-0 text-[#123b6d]" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {st.fullName} · {st.className}
                        </p>
                        <p className="text-xs text-slate-500">Trình độ: {st.currentLevel}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && results.questions.length > 0 && (
            <div>
              <p className="mb-2 px-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Ngân hàng câu hỏi
              </p>
              <div className="space-y-1">
                {results.questions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => navigate(`/ngan-hang-bai-tap`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-[#eef3f9]"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <HelpCircle className="h-4 w-4 shrink-0 text-purple-600" />
                      <div className="truncate">
                        <p className="truncate text-sm font-medium text-slate-900">{q.content}</p>
                        <p className="text-xs text-slate-500">{q.code}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
