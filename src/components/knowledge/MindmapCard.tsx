"use client";

import React from "react";
import { GitBranch } from "lucide-react";
import { MathText } from "@/components/math/MathText";

interface MindmapCardProps {
  lessonNumber: string;
  title: string;
  keyKnowledge: string[];
  formulaNames: string[];
  mathTypeNames: string[];
  mistakeCount: number;
}

export function MindmapCard({
  lessonNumber,
  title,
  keyKnowledge,
  formulaNames,
  mathTypeNames,
  mistakeCount,
}: MindmapCardProps) {
  const branches = [
    {
      label: "Kiến thức trọng tâm",
      color: "border-[#38a3e8] bg-sky-50/70 text-[#123b6d]",
      dot: "bg-[#38a3e8]",
      items:
        keyKnowledge.length > 0
          ? keyKnowledge.slice(0, 3)
          : ["Chưa cập nhật nhánh kiến thức trọng tâm"],
    },
    {
      label: "Công thức cần nhớ",
      color: "border-[#123b6d] bg-[#eef3f9] text-[#123b6d]",
      dot: "bg-[#123b6d]",
      items:
        formulaNames.length > 0
          ? formulaNames.slice(0, 4)
          : ["Xem bảng công thức ở phần Tổng quan"],
    },
    {
      label: "Các dạng toán chính",
      color: "border-purple-500 bg-purple-50/70 text-purple-900",
      dot: "bg-purple-600",
      items:
        mathTypeNames.length > 0
          ? mathTypeNames.slice(0, 4)
          : ["Chưa tạo dạng toán cho bài này"],
    },
    {
      label: "Lưu ý & Lỗi sai",
      color: "border-rose-400 bg-rose-50/70 text-rose-900",
      dot: "bg-rose-500",
      items: [
        mistakeCount > 0
          ? `${mistakeCount} lỗi học sinh thường mắc đã được ghi chú`
          : "Kiểm tra điều kiện xác định & dấu ngoặc",
      ],
    },
  ];

  return (
    <div className="tutor-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#123b6d]">
          <GitBranch className="h-5 w-5 text-[#38a3e8]" />
          <h3 className="text-[16px] font-bold">Sơ đồ tư duy bài học</h3>
        </div>
        <span className="rounded-full bg-[#eef3f9] px-3 py-1 text-[11px] font-semibold text-[#123b6d]">
          Tự động đồng bộ
        </span>
      </div>

      <div className="flex flex-col items-center">
        {/* Central Node */}
        <div className="relative z-10 rounded-2xl bg-[#123b6d] px-6 py-3.5 text-center text-white shadow-md">
          <p className="text-[11px] font-semibold tracking-wider text-sky-200 uppercase">
            {lessonNumber}
          </p>
          <p className="mt-0.5 text-[15px] font-bold">{title}</p>
        </div>

        {/* Connector stem */}
        <div className="h-6 w-0.5 bg-slate-300" />
        <div className="hidden h-0.5 w-3/4 bg-slate-300 md:block" />

        {/* 4 Branches */}
        <div className="mt-3 grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          {branches.map((branch, idx) => (
            <div
              key={idx}
              className={`rounded-xl border-l-4 p-4 ${branch.color}`}
            >
              <div className="mb-2 flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${branch.dot}`} />
                <p className="text-[13px] font-bold uppercase tracking-wide">
                  {branch.label}
                </p>
              </div>
              <ul className="space-y-1.5 text-[13px] text-slate-700">
                {branch.items.map((item, i) => (
                  <li key={i} className="leading-snug">
                    • <MathText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
