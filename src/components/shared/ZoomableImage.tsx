"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

interface ZoomableImageProps {
  src: string;
  alt?: string;
  caption?: string;
  className?: string;
}

export function ZoomableImage({
  src,
  alt = "Hình minh họa",
  caption,
  className = "max-h-72 max-w-full rounded-xl border border-slate-200 bg-white p-2 shadow-2xs",
}: ZoomableImageProps) {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "+" || e.key === "=") {
        setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))));
      } else if (e.key === "-") {
        setScale((s) => Math.max(0.5, Number((s - 0.25).toFixed(2))));
      } else if (e.key === "0") {
        setScale(1);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleOpen = () => {
    setScale(1);
    setOpen(true);
  };

  return (
    <>
      <span className="group relative inline-flex max-w-full flex-col items-center">
        <button
          type="button"
          onClick={handleOpen}
          className="relative inline-flex cursor-zoom-in items-center justify-center rounded-xl focus:outline-none focus:ring-2 focus:ring-[#38a3e8]"
          title="Nhấn để phóng to hình"
        >
          <img src={src} alt={alt} className={`${className} transition group-hover:shadow-md`} />
          <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-xs transition group-hover:opacity-100">
            <Maximize2 className="h-3 w-3" />
            <span>Phóng to</span>
          </span>
        </button>
        {caption && (
          <span className="mt-1 text-center text-[11.5px] italic text-slate-500">{caption}</span>
        )}
      </span>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          >
            {/* Thanh điều khiển zoom */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mb-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1.5 text-white shadow-lg"
            >
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.25).toFixed(2))))}
                className="rounded-full p-1.5 hover:bg-white/15"
                title="Thu nhỏ (-)"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-12 text-center text-[12px] font-semibold">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))))}
                className="rounded-full p-1.5 hover:bg-white/15"
                title="Phóng to (+)"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale(1)}
                className="rounded-full p-1.5 hover:bg-white/15"
                title="Khôi phục kích thước (0)"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <span className="mx-1 h-4 w-px bg-white/20" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-semibold hover:bg-white/25"
                title="Đóng (Esc)"
              >
                <X className="h-3.5 w-3.5" />
                <span>Đóng</span>
              </button>
            </div>

            {/* Khung ảnh phóng to */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82vh] max-w-[92vw] items-center justify-center overflow-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl"
            >
              <img
                src={src}
                alt={alt}
                style={{
                  width: scale === 1 ? "auto" : `${Math.round(scale * 720)}px`,
                  maxWidth: scale === 1 ? "85vw" : "none",
                  maxHeight: scale === 1 ? "74vh" : "none",
                }}
                className="min-w-[min(78vw,680px)] object-contain transition-[width] duration-150"
              />
            </div>

            {(caption || alt) && (
              <p
                onClick={(e) => e.stopPropagation()}
                className="mt-2.5 max-w-2xl text-center text-[13px] font-medium text-white/90"
              >
                {caption || alt}
              </p>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
