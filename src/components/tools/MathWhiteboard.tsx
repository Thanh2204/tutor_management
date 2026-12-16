"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pen, Eraser, Trash2, Download, Grid3X3 } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = ["#123b6d", "#0284c7", "#dc2626", "#059669", "#0f172a"];

export function MathWhiteboard() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [color, setColor] = useState("#123b6d");
  const [lineWidth, setLineWidth] = useState(3);
  const [showGrid, setShowGrid] = useState(true);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = tool === "eraser" ? 18 : lineWidth;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `math-whiteboard-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="tutor-card space-y-4 p-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTool("pen")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] font-semibold",
              tool === "pen" ? "bg-[#123b6d] text-white" : "bg-slate-100 text-slate-700"
            )}
          >
            <Pen className="h-4 w-4" />
            <span>Bút vẽ</span>
          </button>
          <button
            type="button"
            onClick={() => setTool("eraser")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] font-semibold",
              tool === "eraser" ? "bg-[#123b6d] text-white" : "bg-slate-100 text-slate-700"
            )}
          >
            <Eraser className="h-4 w-4" />
            <span>Tẩy</span>
          </button>

          <div className="mx-1 flex items-center gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setTool("pen");
                }}
                className={cn(
                  "h-6 w-6 rounded-full border-2 transition",
                  color === c && tool === "pen" ? "scale-110 border-sky-400" : "border-white shadow-2xs"
                )}
                style={{ backgroundColor: c }}
                aria-label={`Màu ${c}`}
              />
            ))}
          </div>

          <input
            type="range"
            min={1}
            max={10}
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="w-24 accent-[#123b6d]"
            title="Độ dày nét bút"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold",
              showGrid
                ? "border-sky-200 bg-sky-50 text-[#123b6d]"
                : "border-slate-200 bg-white text-slate-600"
            )}
          >
            <Grid3X3 className="h-4 w-4" />
            <span>Ô ly</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-[12.5px] font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>Xóa bảng</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#123b6d] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#0e2f58]"
          >
            <Download className="h-4 w-4" />
            <span>Xuất ảnh PNG</span>
          </button>
        </div>
      </div>

      {/* Canvas Container */}
      <div
        className="relative overflow-hidden rounded-xl border border-slate-200"
        style={
          showGrid
            ? {
                backgroundImage:
                  "linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }
            : undefined
        }
      >
        <canvas
          ref={canvasRef}
          width={1000}
          height={460}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="block h-[420px] w-full cursor-crosshair touch-none opacity-90"
        />
      </div>
    </div>
  );
}
