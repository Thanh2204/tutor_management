import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";

interface PhaseRoadmapCardProps {
  title: string;
  subtitle: string;
  phaseLabel: string;
  features: string[];
  statsLabel?: string;
  statsValue?: number | string;
}

export function PhaseRoadmapCard({
  title,
  subtitle,
  phaseLabel,
  features,
  statsLabel,
  statsValue,
}: PhaseRoadmapCardProps) {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-slate-500">
            <Link href="/" className="hover:text-[#123b6d]">
              Tổng quan
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">{title}</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">{subtitle}</p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#eef3f9] px-4 py-1.5 text-[13px] font-bold text-[#123b6d]">
          <Layers className="h-4 w-4 text-[#38a3e8]" />
          <span>{phaseLabel}</span>
        </span>
      </header>

      <div className="tutor-card p-6 sm:p-8">
        {statsLabel !== undefined && statsValue !== undefined && (
          <div className="mb-6 inline-flex items-center gap-3 rounded-xl bg-[#eef3f9] px-4 py-2.5">
            <span className="text-[13px] font-medium text-slate-600">{statsLabel}:</span>
            <span className="text-[18px] font-bold text-[#123b6d]">{statsValue}</span>
          </div>
        )}

        <h2 className="text-[16px] font-bold text-slate-900">
          Các tính năng đã thiết kế schema và sẵn sàng triển khai trong {phaseLabel}:
        </h2>

        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {features.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-[#f7f9fc] p-3.5 text-[14px] text-slate-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38a3e8]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/chuong-trinh"
            className="inline-flex items-center gap-2 rounded-xl bg-[#123b6d] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#0e2f58]"
          >
            <span>Mở Chương trình Toán 11</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Quay về Tổng quan
          </Link>
        </div>
      </div>
    </div>
  );
}
