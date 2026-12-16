"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Save, Database, Sparkles, CheckCircle2, UserCheck } from "lucide-react";

interface SettingsClientProps {
  initialTutor: {
    fullName: string;
    displayName: string;
    schoolYear: string;
    email: string;
  };
  geminiConfigured: boolean;
  supabaseConfigured: boolean;
}

export function SettingsClient({
  initialTutor,
  geminiConfigured,
  supabaseConfigured,
}: SettingsClientProps) {
  const [fullName, setFullName] = useState(initialTutor.fullName);
  const [displayName, setDisplayName] = useState(initialTutor.displayName);
  const [schoolYear, setSchoolYear] = useState(initialTutor.schoolYear);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, displayName, schoolYear }),
      });
      if (res.ok) {
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <Link href="/" className="hover:text-[#123b6d]">
            Tổng quan
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700">Cài đặt</span>
        </div>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
          Cài đặt không gian giảng dạy
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">
          Cấu hình hồ sơ gia sư, năm học hiện tại và kiểm tra trạng thái kết nối AI / Database.
        </p>
      </header>

      {savedToast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>Đã lưu cài đặt gia sư thành công!</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleSave} className="tutor-card space-y-4 p-6">
          <div className="flex items-center gap-2 text-[#123b6d]">
            <UserCheck className="h-5 w-5 text-[#38a3e8]" />
            <h2 className="text-[17px] font-bold">Thông tin gia sư (Admin duy nhất)</h2>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Họ và tên đầy đủ (in trên tài liệu Word/PDF)
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Tên gọi hiển thị trên Dashboard (VD: cô Mai, thầy Nam)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-600">
              Năm học hiện tại
            </label>
            <input
              type="text"
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123b6d] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
          </button>
        </form>

        <div className="space-y-4">
          <div className="tutor-card p-6">
            <div className="flex items-center gap-2 text-[#123b6d]">
              <Sparkles className="h-5 w-5 text-[#38a3e8]" />
              <h2 className="text-[16px] font-bold">Trạng thái Gemini AI Assistant</h2>
            </div>
            <p className="mt-2 text-[13.5px] text-slate-600">
              Trạng thái:{" "}
              <strong className={geminiConfigured ? "text-emerald-700" : "text-[#0284c7]"}>
                {geminiConfigured ? "Đã kết nối Gemini API" : "Đang dùng chế độ mẫu thông minh"}
              </strong>
            </p>
            <p className="mt-1.5 text-[12.5px] text-slate-500">
              Để bật AI Gemini tạo giáo án & phân tích chuyên sâu, thêm dòng{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5">GEMINI_API_KEY=&quot;...&quot;</code>{" "}
              vào tệp <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.local</code> rồi
              khởi động lại server.
            </p>
          </div>

          <div className="tutor-card p-6">
            <div className="flex items-center gap-2 text-[#123b6d]">
              <Database className="h-5 w-5 text-[#38a3e8]" />
              <h2 className="text-[16px] font-bold">Cơ sở dữ liệu (SQLite / Supabase)</h2>
            </div>
            <p className="mt-2 text-[13.5px] text-slate-600">
              Hiện tại: <strong className="text-emerald-700">SQLite cục bộ (prisma/dev.db)</strong>
              {" · "}Supabase:{" "}
              <strong>{supabaseConfigured ? "Đã khai báo" : "Chưa kết nối"}</strong>
            </p>
            <p className="mt-1.5 text-[12.5px] text-slate-500">
              Schema PostgreSQL cho Supabase đã chuẩn bị sẵn trong{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5">
                prisma/schema.supabase.prisma
              </code>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
