"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Calculator, Timer, Sigma } from "lucide-react";
import { MathFormula } from "@/components/math/MathText";

export function UtilityTools() {
  // 1. Scientific Calculator
  const [expr, setExpr] = useState("sin(pi/6) + log10(100)");
  const [calcResult, setCalcResult] = useState("2.5");

  const evaluateExpr = (input: string) => {
    try {
      const sanitized = input
        .replace(/pi/gi, "Math.PI")
        .replace(/\bsin\(/g, "Math.sin(")
        .replace(/\bcos\(/g, "Math.cos(")
        .replace(/\btan\(/g, "Math.tan(")
        .replace(/\bsqrt\(/g, "Math.sqrt(")
        .replace(/\bln\(/g, "Math.log(")
        .replace(/\blog10\(/g, "Math.log10(")
        .replace(/\^/g, "**");
      // Only allow safe math chars
      if (/[^0-9+\-*/().,\sMathPISQRTsincostanlog10eE]/.test(sanitized.replace(/Math\.\w+/g, ""))) {
        setCalcResult("Biểu thức không hợp lệ");
        return;
      }
      const val = Function(`"use strict"; return (${sanitized});`)();
      setCalcResult(Number.isFinite(val) ? String(Number(val.toFixed(6))) : "Không xác định");
    } catch {
      setCalcResult("Lỗi cú pháp");
    }
  };

  // 2. Countdown Exam Timer
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  // 3. KaTeX Converter
  const [latexInput, setLatexInput] = useState(
    "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1,\\qquad (\\sin u)' = u'\\cos u"
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Máy tính khoa học */}
      <div className="tutor-card space-y-3 p-5">
        <div className="flex items-center gap-2 text-[#123b6d]">
          <Calculator className="h-5 w-5 text-[#38a3e8]" />
          <h3 className="text-[16px] font-bold">Máy tính khoa học</h3>
        </div>
        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[13.5px]"
          placeholder="sin(pi/6) + sqrt(16)"
        />
        <div className="flex flex-wrap gap-1.5">
          {["sin(pi/6)", "cos(pi/3)", "log10(100)", "ln(2.71828)", "sqrt(2)", "2^10"].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setExpr(chip);
                evaluateExpr(chip);
              }}
              className="rounded-lg bg-[#eef3f9] px-2.5 py-1 font-mono text-[11.5px] font-semibold text-[#123b6d] hover:bg-sky-100"
            >
              {chip}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => evaluateExpr(expr)}
          className="w-full rounded-xl bg-[#123b6d] py-2 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
        >
          Tính kết quả
        </button>
        <div className="rounded-xl bg-[#f7f9fc] p-3 text-right font-mono text-[20px] font-bold text-[#123b6d]">
          = {calcResult}
        </div>
      </div>

      {/* Đồng hồ bấm giờ làm bài */}
      <div className="tutor-card flex flex-col justify-between space-y-4 p-5">
        <div className="flex items-center gap-2 text-[#123b6d]">
          <Timer className="h-5 w-5 text-[#38a3e8]" />
          <h3 className="text-[16px] font-bold">Đồng hồ bấm giờ kiểm tra</h3>
        </div>

        <div className="rounded-2xl bg-[#123b6d] py-6 text-center font-mono text-[42px] font-bold tracking-wider text-white">
          {mins}:{secs}
        </div>

        <div className="flex justify-center gap-2">
          {[15, 45, 90].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(m * 60);
              }}
              className="rounded-lg bg-[#eef3f9] px-3 py-1 text-[12px] font-bold text-[#123b6d] hover:bg-sky-100"
            >
              {m} phút
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#38a3e8] px-4 py-2 text-[13px] font-semibold text-white hover:bg-sky-500"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? "Tạm dừng" : "Bắt đầu"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(15 * 60);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>

      {/* Bộ chuyển đổi & xem trước KaTeX */}
      <div className="tutor-card space-y-3 p-5">
        <div className="flex items-center gap-2 text-[#123b6d]">
          <Sigma className="h-5 w-5 text-[#38a3e8]" />
          <h3 className="text-[16px] font-bold">Trình thử công thức KaTeX</h3>
        </div>
        <textarea
          rows={3}
          value={latexInput}
          onChange={(e) => setLatexInput(e.target.value)}
          className="w-full rounded-xl border border-slate-200 p-2.5 font-mono text-[12.5px]"
        />
        <div className="overflow-x-auto rounded-xl border border-sky-100 bg-[#f7f9fc] p-4 text-center">
          <MathFormula latex={latexInput} displayMode />
        </div>
      </div>
    </div>
  );
}
