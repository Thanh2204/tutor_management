"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X, Sun, Moon, Maximize2 } from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";

export interface SlideData {
  tag: string;
  title: string;
  body?: string;
  bullets?: string[];
  formulas?: Array<{ name: string; latex: string; note?: string }>;
  isCover?: boolean;
  subtitle?: string;
}

interface PresentationModalProps {
  open: boolean;
  onClose: () => void;
  slides: SlideData[];
}

export function PresentationModal({ open, onClose, slides }: PresentationModalProps) {
  const [index, setIndex] = useState(0);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" || e.key === " ") {
        setIndex((i) => Math.min(slides.length - 1, i + 1));
      }
      if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, slides.length]);

  const current = useMemo(() => slides[index] ?? slides[0], [slides, index]);

  if (!open || !current) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col ${
        darkMode ? "bg-[#0b1f3a] text-white" : "bg-[#f7f9fc] text-slate-900"
      }`}
    >
      {/* Top toolbar */}
      <div
        className={`flex items-center justify-between border-b px-6 py-3 ${
          darkMode ? "border-white/10 bg-[#123b6d]" : "border-slate-200 bg-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <Maximize2 className="h-4 w-4 text-[#38a3e8]" />
          <span className="text-[14px] font-bold">
            Chế độ trình chiếu bài giảng
          </span>
          <span className="rounded-full bg-[#38a3e8]/15 px-2.5 py-0.5 text-[12px] font-semibold text-[#38a3e8]">
            Slide {index + 1} / {slides.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold ${
              darkMode
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{darkMode ? "Nền sáng" : "Nền tối"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-1.5 text-[12px] font-semibold text-rose-500 hover:bg-rose-500/25"
          >
            <X className="h-4 w-4" />
            <span>Thoát (Esc)</span>
          </button>
        </div>
      </div>

      {/* Main Slide Stage */}
      <div className="flex flex-1 items-center justify-center overflow-y-auto p-6 sm:p-10">
        {current.isCover ? (
          <div className="w-full max-w-5xl rounded-3xl bg-[#123b6d] p-12 text-white shadow-2xl sm:p-16">
            <span className="inline-block rounded-full bg-[#38a3e8]/25 px-4 py-1 text-[13px] font-bold tracking-wider text-sky-200 uppercase">
              {current.tag}
            </span>
            <h1 className="mt-6 text-[36px] leading-tight font-bold sm:text-[48px]">
              {current.title}
            </h1>
            {current.subtitle && (
              <p className="mt-4 text-[18px] text-sky-100/85">{current.subtitle}</p>
            )}
          </div>
        ) : (
          <div
            className={`w-full max-w-5xl rounded-3xl border p-8 shadow-xl sm:p-12 ${
              darkMode
                ? "border-white/15 bg-[#123b6d]/90 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            <span className="inline-block rounded-full bg-[#38a3e8]/15 px-3.5 py-1 text-[12px] font-bold tracking-wider text-[#38a3e8] uppercase">
              {current.tag}
            </span>
            <h2 className="mt-3 text-[26px] font-bold sm:text-[34px]">{current.title}</h2>

            {current.body && (
              <div className="mt-6 text-[18px] leading-relaxed sm:text-[20px]">
                <MathText text={current.body} />
              </div>
            )}

            {current.bullets && current.bullets.length > 0 && (
              <ul className="mt-6 space-y-3.5 text-[18px] leading-relaxed sm:text-[20px]">
                {current.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#38a3e8]" />
                    <MathText text={b} />
                  </li>
                ))}
              </ul>
            )}

            {current.formulas && current.formulas.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-4">
                {current.formulas.map((f, i) => (
                  <div
                    key={i}
                    className={`rounded-2xl border p-5 ${
                      darkMode
                        ? "border-white/15 bg-white/5"
                        : "border-sky-200 bg-[#f7f9fc]"
                    }`}
                  >
                    <p className="text-[13px] font-bold tracking-wide text-[#38a3e8] uppercase">
                      {f.name}
                    </p>
                    <div className="mt-2 overflow-x-auto text-[20px]">
                      <MathFormula latex={f.latex} displayMode />
                    </div>
                    {f.note && (
                      <p className="mt-1 text-[13px] opacity-75">
                        <MathText text={f.note} />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div
        className={`flex items-center justify-between border-t px-6 py-4 ${
          darkMode ? "border-white/10 bg-[#123b6d]" : "border-slate-200 bg-white"
        }`}
      >
        <p className="text-[12px] opacity-70">
          Dùng phím ← / → hoặc phím Cách để chuyển slide
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300/60 px-4 py-2 text-[13px] font-semibold disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Slide trước</span>
          </button>
          <button
            type="button"
            disabled={index >= slides.length - 1}
            onClick={() => setIndex((i) => Math.min(slides.length - 1, i + 1))}
            className="inline-flex items-center gap-1 rounded-xl bg-[#38a3e8] px-4 py-2 text-[13px] font-semibold text-white hover:bg-sky-500 disabled:opacity-40"
          >
            <span>Slide tiếp</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
