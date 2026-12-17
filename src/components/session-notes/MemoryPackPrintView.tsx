"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import type { StudyMemoryPack } from "@/lib/memory-pack-types";

interface MemoryPackPrintViewProps {
  pack: StudyMemoryPack;
}

export function MemoryPackPrintView({ pack }: MemoryPackPrintViewProps) {
  return (
    <div className="min-h-screen bg-slate-100 py-6 print:bg-white print:py-0">
      {/* Control bar (hidden when printing) */}
      <div className="mx-auto mb-4 flex max-w-[820px] items-center justify-between px-4 print:hidden">
        <Link
          href="/ghi-chu-buoi-hoc"
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-300 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Note buổi học
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#123b6d] px-4 py-2 text-[13.5px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
        >
          <Printer className="h-4 w-4" />
          In / Lưu PDF A4
        </button>
      </div>

      {/* A4 Sheet */}
      <article className="mx-auto max-w-[820px] space-y-5 rounded-[16px] bg-white p-8 shadow-sm print:max-w-none print:rounded-none print:p-6 print:shadow-none">
        {/* Header */}
        <header className="border-b-2 border-[#123b6d] pb-4 text-center">
          <div className="text-[11px] font-bold tracking-widest text-[#38a3e8] uppercase">
            PHIẾU GHI NHỚ SAU BUỔI HỌC • TOÁN 11 KNTT
          </div>
          <h1 className="mt-1 text-[21px] font-bold text-[#123b6d]">{pack.title}</h1>
          <div className="mt-1.5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] text-slate-600">
            {pack.studentName && <span>Học sinh: <strong>{pack.studentName}</strong></span>}
            <span>Ngày học: {pack.sessionDate}</span>
            <span>Gia sư: {pack.tutorName}</span>
          </div>
        </header>

        {/* 1. Tóm tắt */}
        {pack.summaryBullets.length > 0 && (
          <section className="break-inside-avoid rounded-[12px] border border-sky-200 bg-sky-50/60 p-4">
            <h2 className="mb-2 text-[14px] font-bold text-[#123b6d]">
              1. TÓM TẮT 1 PHÚT — TRỌNG TÂM CẦN NHỚ
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-[12.5px] text-slate-800">
              {pack.summaryBullets.map((b, i) => (
                <li key={i}>
                  <MathText text={b} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 2. Công thức */}
        {pack.formulaGroups.map((group) => (
          <section key={group.id} className="break-inside-avoid space-y-2">
            <div className="rounded-[8px] bg-[#123b6d] px-3.5 py-2 text-white">
              <h2 className="text-[14px] font-bold">{group.topic}</h2>
            </div>
            {group.mnemonic && (
              <div className="rounded-[8px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
                <strong>Mẹo nhớ nhanh:</strong> <MathText text={group.mnemonic} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              {group.items.map((item) => (
                <div
                  key={item.id}
                  className="break-inside-avoid rounded-[10px] border border-slate-200 bg-slate-50/70 p-2.5"
                >
                  <div className="mb-1 text-[12px] font-bold text-[#123b6d]">{item.name}</div>
                  {item.latex && (
                    <div className="mb-1 overflow-x-auto rounded bg-white px-2 py-1.5 text-center text-[12.5px]">
                      <MathFormula latex={item.latex} />
                    </div>
                  )}
                  {item.tip && (
                    <div className="text-[11px] text-slate-600">
                      <MathText text={item.tip} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* 3. Bảng so sánh */}
        {pack.comparisonTables.map((tbl) => (
          <section key={tbl.id} className="break-inside-avoid">
            <h2 className="mb-2 text-[14px] font-bold text-[#123b6d]">⚖️ {tbl.title}</h2>
            <table className="w-full border-collapse text-left text-[12px]">
              <thead>
                <tr className="bg-[#123b6d] text-white">
                  <th className="border border-slate-300 px-2.5 py-1.5">Tiêu chí</th>
                  {tbl.columns.map((c, i) => (
                    <th key={i} className="border border-slate-300 px-2.5 py-1.5">
                      <MathText text={c} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tbl.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-semibold">
                      <MathText text={r.criteria} />
                    </td>
                    {r.values.map((v, j) => (
                      <td key={j} className="border border-slate-300 px-2.5 py-1.5">
                        <MathText text={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}

        {/* 4. Sơ đồ nhận diện */}
        {pack.decisionFlows.map((flow) => (
          <section key={flow.id} className="space-y-2">
            <h2 className="text-[14px] font-bold text-[#123b6d]">🧭 {flow.title}</h2>
            <div className="space-y-2">
              {flow.cases.map((c, idx) => (
                <div
                  key={c.id}
                  className="break-inside-avoid rounded-[10px] border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50/40 p-3 text-[12px]"
                >
                  <div className="font-bold text-slate-900">
                    {idx + 1}. <MathText text={c.pattern} /> —{" "}
                    <span className="text-emerald-700">{c.badge}</span>
                  </div>
                  <div className="mt-0.5 font-medium text-emerald-800">
                    → <MathText text={c.method} />
                  </div>
                  {c.miniExample && (
                    <div className="mt-1 rounded bg-white px-2.5 py-1 text-[11.5px]">
                      <strong>VD:</strong> <MathText text={c.miniExample} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* 5. Cảnh báo bẫy hay sai */}
        {pack.mistakeAlerts.length > 0 && (
          <section className="break-inside-avoid space-y-2">
            <h2 className="text-[14px] font-bold text-rose-700">⚠️ BẪY HAY SAI CẦN TRÁNH</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {pack.mistakeAlerts.map((m) => (
                <div
                  key={m.id}
                  className="break-inside-avoid rounded-[10px] border border-rose-200 bg-rose-50/50 p-2.5 text-[11.5px]"
                >
                  <div className="mb-1 font-bold text-rose-700">{m.topic}</div>
                  <div className="text-rose-800">
                    <strong>❌ Sai:</strong> <MathText text={m.wrong} />
                  </div>
                  <div className="mt-0.5 text-emerald-800">
                    <strong>✅ Đúng:</strong> <MathText text={m.right} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. Checklist & BTVN */}
        <div className="grid grid-cols-2 gap-3 break-inside-avoid">
          <section className="rounded-[10px] border border-slate-200 p-3 text-[12px]">
            <h3 className="mb-1.5 font-bold text-[#123b6d]">✅ Tự đánh dấu đã thuộc</h3>
            <ul className="space-y-1 text-slate-700">
              {pack.checklist.map((item, i) => (
                <li key={i}>
                  ☐ <MathText text={item} />
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-[10px] border border-blue-200 bg-blue-50/50 p-3 text-[12px]">
            <h3 className="mb-1.5 font-bold text-[#123b6d]">📝 Bài tập & Dặn dò về nhà</h3>
            <div className="whitespace-pre-line text-slate-700">
              {pack.homework ? <MathText text={pack.homework} /> : "Ôn lại phiếu và làm bài trong vở."}
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
