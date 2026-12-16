"use client";

import React, { useMemo, useState } from "react";
import { MathFormula } from "@/components/math/MathText";
import { cn } from "@/lib/utils";

type Mode = "trig" | "exp" | "log" | "tangent";

export function MathVisualizer() {
  const [mode, setMode] = useState<Mode>("trig");
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(0);
  const [x0, setX0] = useState(1);

  const width = 640;
  const height = 380;
  const scale = 38; // px per unit
  const cx = width / 2;
  const cy = height / 2;

  const toSvgX = (x: number) => cx + x * scale;
  const toSvgY = (y: number) => cy - y * scale;

  const { pathD, tangentD, pointM, formulaLatex, derivativeInfo } = useMemo(() => {
    const evalFn = (x: number): number | null => {
      if (mode === "trig") return a * Math.sin(b * x + c);
      if (mode === "exp") {
        const base = Math.max(0.15, a === 1 ? 1.05 : a);
        return Math.pow(base, x) + c;
      }
      if (mode === "log") {
        const base = Math.max(0.15, a === 1 ? 1.05 : a);
        if (x - b <= 0.02) return null;
        return Math.log(x - b) / Math.log(base) + c;
      }
      // tangent: cubic f(x) = 0.25*a*x^3 + 0.5*b*x^2 + c*x
      return 0.25 * a * x * x * x + 0.5 * b * x * x + c * x;
    };

    let d = "";
    let started = false;
    for (let x = -8.5; x <= 8.5; x += 0.06) {
      const y = evalFn(x);
      if (y === null || !Number.isFinite(y) || Math.abs(y) > 12) {
        started = false;
        continue;
      }
      const sx = toSvgX(x).toFixed(1);
      const sy = toSvgY(y).toFixed(1);
      d += started ? ` L ${sx} ${sy}` : `M ${sx} ${sy}`;
      started = true;
    }

    let tD = "";
    let pt: { x: number; y: number } | null = null;
    let derivStr = "";

    if (mode === "tangent") {
      const y0 = evalFn(x0) ?? 0;
      const slope = 0.75 * a * x0 * x0 + b * x0 + c;
      pt = { x: toSvgX(x0), y: toSvgY(y0) };
      const x1 = -8;
      const y1 = slope * (x1 - x0) + y0;
      const x2 = 8;
      const y2 = slope * (x2 - x0) + y0;
      tD = `M ${toSvgX(x1).toFixed(1)} ${toSvgY(y1).toFixed(1)} L ${toSvgX(x2).toFixed(1)} ${toSvgY(y2).toFixed(1)}`;
      derivStr = `f(${x0.toFixed(1)}) = ${y0.toFixed(2)},\\quad f'(${x0.toFixed(1)}) = ${slope.toFixed(2)}`;
    }

    let latex = "";
    if (mode === "trig") {
      latex = `y = ${a}\\sin(${b}x ${c >= 0 ? "+" : ""}${c})`;
    } else if (mode === "exp") {
      const base = Math.max(0.15, a === 1 ? 1.05 : a);
      latex = `y = (${base.toFixed(2)})^x ${c >= 0 ? "+" : ""}${c}`;
    } else if (mode === "log") {
      const base = Math.max(0.15, a === 1 ? 1.05 : a);
      latex = `y = \\log_{${base.toFixed(2)}}(x ${b >= 0 ? "-" : "+"}${Math.abs(b)}) ${c >= 0 ? "+" : ""}${c}`;
    } else {
      latex = `f(x) = ${(0.25 * a).toFixed(2)}x^3 + ${(0.5 * b).toFixed(2)}x^2 + ${c}x`;
    }

    return {
      pathD: d,
      tangentD: tD,
      pointM: pt,
      formulaLatex: latex,
      derivativeInfo: derivStr,
    };
  }, [mode, a, b, c, x0]);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Controls */}
      <div className="tutor-card space-y-4 p-5 xl:col-span-4">
        <p className="text-[14px] font-bold text-[#123b6d]">Chọn mô hình Toán 11</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "trig" as const, label: "Lượng giác sin" },
            { id: "exp" as const, label: "Hàm số mũ" },
            { id: "log" as const, label: "Hàm lôgarit" },
            { id: "tangent" as const, label: "Đạo hàm & Tiếp tuyến" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                if (m.id === "exp" || m.id === "log") {
                  setA(2);
                  setB(0);
                  setC(0);
                } else if (m.id === "tangent") {
                  setA(1);
                  setB(0);
                  setC(-1);
                  setX0(1);
                } else {
                  setA(2);
                  setB(1);
                  setC(0);
                }
              }}
              className={cn(
                "rounded-xl border px-3 py-2 text-[12.5px] font-semibold transition",
                mode === m.id
                  ? "border-[#123b6d] bg-[#123b6d] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#eef3f9] p-3.5 text-center">
          <MathFormula latex={formulaLatex} displayMode />
          {derivativeInfo && (
            <div className="mt-1 text-[13px] text-purple-800">
              <MathFormula latex={derivativeInfo} />
            </div>
          )}
        </div>

        <div className="space-y-3 text-[13px]">
          <div>
            <div className="mb-1 flex justify-between font-semibold text-slate-700">
              <span>{mode === "exp" || mode === "log" ? "Cơ số a" : "Tham số a"}</span>
              <span className="text-[#123b6d]">{a}</span>
            </div>
            <input
              type="range"
              min={mode === "exp" || mode === "log" ? 0.2 : -3}
              max={mode === "exp" || mode === "log" ? 4 : 3}
              step={0.1}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full accent-[#123b6d]"
            />
          </div>

          {mode !== "exp" && (
            <div>
              <div className="mb-1 flex justify-between font-semibold text-slate-700">
                <span>Tham số b</span>
                <span className="text-[#123b6d]">{b}</span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.2}
                value={b}
                onChange={(e) => setB(Number(e.target.value))}
                className="w-full accent-[#38a3e8]"
              />
            </div>
          )}

          <div>
            <div className="mb-1 flex justify-between font-semibold text-slate-700">
              <span>Tham số c</span>
              <span className="text-[#123b6d]">{c}</span>
            </div>
            <input
              type="range"
              min={-3}
              max={3}
              step={0.2}
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="w-full accent-[#38a3e8]"
            />
          </div>

          {mode === "tangent" && (
            <div>
              <div className="mb-1 flex justify-between font-semibold text-purple-800">
                <span>Hoành độ tiếp điểm x₀</span>
                <span>{x0}</span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={x0}
                onChange={(e) => setX0(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          )}
        </div>
      </div>

      {/* SVG Graph Canvas */}
      <div className="tutor-card flex items-center justify-center overflow-x-auto p-4 xl:col-span-8">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full max-w-[680px] rounded-xl border border-slate-200 bg-white"
        >
          {/* Grid lines */}
          {Array.from({ length: 17 }, (_, i) => i - 8).map((u) => (
            <line
              key={`vx-${u}`}
              x1={toSvgX(u)}
              y1={0}
              x2={toSvgX(u)}
              y2={height}
              stroke={u === 0 ? "#334155" : "#e2e8f0"}
              strokeWidth={u === 0 ? 1.5 : 1}
            />
          ))}
          {Array.from({ length: 11 }, (_, i) => i - 5).map((u) => (
            <line
              key={`hy-${u}`}
              x1={0}
              y1={toSvgY(u)}
              x2={width}
              y2={toSvgY(u)}
              stroke={u === 0 ? "#334155" : "#e2e8f0"}
              strokeWidth={u === 0 ? 1.5 : 1}
            />
          ))}

          {/* Axis labels */}
          <text x={width - 18} y={cy - 8} fontSize={12} fill="#334155" fontWeight="bold">
            x
          </text>
          <text x={cx + 8} y={16} fontSize={12} fill="#334155" fontWeight="bold">
            y
          </text>
          <text x={cx + 6} y={cy + 14} fontSize={11} fill="#64748b">
            O
          </text>

          {/* Main curve */}
          {pathD && (
            <path d={pathD} fill="none" stroke="#123b6d" strokeWidth={2.5} />
          )}

          {/* Tangent line */}
          {tangentD && (
            <path
              d={tangentD}
              fill="none"
              stroke="#7c3aed"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
          )}

          {/* Tangent point */}
          {pointM && (
            <circle cx={pointM.x} cy={pointM.y} r={5.5} fill="#ef4444" stroke="#ffffff" strokeWidth={2} />
          )}
        </svg>
      </div>
    </div>
  );
}
