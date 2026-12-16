"use client";

import React, { useState } from "react";
import { Upload, Download, X, FileSpreadsheet } from "lucide-react";
import type { LessonOptionItem } from "./QuestionBankClient";

interface ImportQuestionsModalProps {
  open: boolean;
  onClose: () => void;
  lessons: LessonOptionItem[];
  onImported: (count: number) => void;
}

export function ImportQuestionsModal({
  open,
  onClose,
  lessons,
  onImported,
}: ImportQuestionsModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fallbackLessonId, setFallbackLessonId] = useState(lessons[0]?.id ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!file) {
      setError("Vui lòng chọn tệp Excel (.xlsx) hoặc CSV.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("lessonId", fallbackLessonId);

      const res = await fetch("/api/questions/import", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể import tệp này.");
        return;
      }
      onImported(data.importedCount ?? 0);
      setFile(null);
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ khi tải lên tệp.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[18px] font-bold text-slate-900">
              Import câu hỏi từ Excel / CSV
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-[#eef3f9] p-4 text-[13px] text-slate-700">
          <p className="font-semibold text-[#123b6d]">
            Định dạng cột hỗ trợ:
          </p>
          <p className="mt-1 text-[12px] text-slate-600">
            <code>MaBaiHoc</code>, <code>DoKho</code>, <code>HinhThuc</code>,{" "}
            <code>DeBai</code>, <code>A</code>, <code>B</code>, <code>C</code>,{" "}
            <code>D</code>, <code>DapAn</code>, <code>LoiGiai</code>, <code>PhuongPhap</code>,{" "}
            <code>Nguon</code>.
          </p>
          <a
            href="/api/questions/import"
            className="mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#0284c7] hover:underline"
          >
            <Download className="h-4 w-4" />
            <span>Tải file Excel mẫu (.xlsx)</span>
          </a>
        </div>

        <form onSubmit={handleImport} className="space-y-4">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Bài học mặc định (nếu dòng không ghi MaBaiHoc)
            </label>
            <select
              value={fallbackLessonId}
              onChange={(e) => setFallbackLessonId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-[#38a3e8]"
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code} — {l.lessonNumber}. {l.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Chọn tệp (.xlsx, .xls, .csv) *
            </label>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-dashed border-slate-300 bg-[#f7f9fc] p-3 text-[13px]"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-[13px] text-rose-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? "Đang import..." : "Bắt đầu Import"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
