"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Compass, PenTool, Wrench } from "lucide-react";
import { MathVisualizer } from "@/components/tools/MathVisualizer";
import { MathWhiteboard } from "@/components/tools/MathWhiteboard";
import { UtilityTools } from "@/components/tools/UtilityTools";
import { cn } from "@/lib/utils";

export default function CongCuPage() {
  const [tab, setTab] = useState<"visualizer" | "whiteboard" | "utilities">("visualizer");

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <Link href="/" className="hover:text-[#123b6d]">
            Tổng quan
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700">Công cụ giảng dạy</span>
        </div>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
          Công cụ hỗ trợ giảng dạy Toán 11
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">
          Trực quan hóa đồ thị Lượng giác – Mũ – Lôgarit – Tiếp tuyến đạo hàm, Bảng viết Toán và tiện ích lớp học.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "visualizer" as const, label: "Math Visualizer (Đồ thị tương tác)", icon: Compass },
          { id: "whiteboard" as const, label: "Math Whiteboard (Bảng viết)", icon: PenTool },
          { id: "utilities" as const, label: "Máy tính, Bấm giờ & KaTeX", icon: Wrench },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition",
                tab === item.id
                  ? "bg-[#123b6d] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "visualizer" && <MathVisualizer />}
      {tab === "whiteboard" && <MathWhiteboard />}
      {tab === "utilities" && <UtilityTools />}
    </div>
  );
}
