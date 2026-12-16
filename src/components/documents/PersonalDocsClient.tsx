"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, FileText, Trash2, X, CheckCircle2 } from "lucide-react";

export interface DocItem {
  id: string;
  title: string;
  category: string;
  fileType: string;
  fileSize: string;
  filePath: string;
  description: string;
  createdAt: string;
}

export function PersonalDocsClient({ initialDocs }: { initialDocs: DocItem[] }) {
  const [docs, setDocs] = useState<DocItem[]>(initialDocs);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Tài liệu bài giảng");
  const [fileType, setFileType] = useState("DOCX");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (catFilter && d.category !== catFilter) return false;
      if (q && !d.title.toLowerCase().includes(q) && !d.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [docs, search, catFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, fileType, description }),
      });
      if (res.ok) {
        const created = await res.json();
        setDocs((prev) => [created, ...prev]);
        setModalOpen(false);
        setTitle("");
        setDescription("");
        notify("Đã lưu tài liệu vào Kho cá nhân.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa tài liệu này khỏi kho?")) return;
    const res = await fetch(`/api/documents?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setDocs((prev) => prev.filter((d) => d.id !== id));
      notify("Đã xóa tài liệu.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-slate-500">
            <Link href="/" className="hover:text-[#123b6d]">
              Tổng quan
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Kho tài liệu cá nhân</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Kho tài liệu cá nhân
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Tự động lưu lịch sử các file Word/PowerPoint đã xuất và quản lý đề thi, giáo án tham khảo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#123b6d] px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm mục tài liệu</span>
        </button>
      </header>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="tutor-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên tài liệu, mô tả..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] pr-3 pl-9 text-[13px]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px]"
        >
          <option value="">Tất cả danh mục</option>
          <option value="Tài liệu bài giảng">Tài liệu bài giảng</option>
          <option value="Slide bài giảng">Slide bài giảng</option>
          <option value="Bộ luyện tập">Bộ luyện tập</option>
          <option value="Đề kiểm tra">Đề kiểm tra</option>
          <option value="Tài liệu tham khảo">Tài liệu tham khảo</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="tutor-card p-10 text-center text-sm text-slate-500">
          Kho tài liệu đang trống. Khi bạn xuất Word/PowerPoint từ Kho kiến thức, Luyện tập hoặc Đề
          thi, tài liệu sẽ tự động xuất hiện tại đây!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((doc) => (
            <div key={doc.id} className="tutor-card flex items-start justify-between gap-3 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3f9] text-[#123b6d]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#eef3f9] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#123b6d]">
                      {doc.fileType}
                    </span>
                    <span className="text-[11.5px] text-slate-400">{doc.category}</span>
                  </div>
                  <p className="mt-1 text-[14.5px] font-bold text-slate-900">{doc.title}</p>
                  {doc.description && (
                    <p className="mt-0.5 text-[12.5px] text-slate-500">{doc.description}</p>
                  )}
                  <p className="mt-1 text-[11px] text-slate-400">
                    {doc.fileSize} · {new Date(doc.createdAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(doc.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                title="Xóa"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-[#123b6d]">Thêm mục tài liệu cá nhân</h2>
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
                  Tên tài liệu *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Danh mục
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  >
                    <option value="Tài liệu bài giảng">Tài liệu bài giảng</option>
                    <option value="Đề kiểm tra">Đề kiểm tra</option>
                    <option value="Bộ luyện tập">Bộ luyện tập</option>
                    <option value="Tài liệu tham khảo">Tài liệu tham khảo</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                    Định dạng
                  </label>
                  <select
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                  >
                    <option value="DOCX">DOCX</option>
                    <option value="PDF">PDF</option>
                    <option value="PPTX">PPTX</option>
                    <option value="XLSX">XLSX</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-600">
                  Ghi chú / Mô tả
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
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
                  className="rounded-xl bg-[#123b6d] px-5 py-2 text-[13px] font-semibold text-white"
                >
                  {saving ? "Đang lưu..." : "Lưu tài liệu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
