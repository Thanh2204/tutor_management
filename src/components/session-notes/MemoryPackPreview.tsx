"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Download,
  Printer,
  FileText,
  Copy,
  Check,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Send,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Scale,
  BookOpen,
} from "lucide-react";
import { MathFormula, MathText } from "@/components/math/MathText";
import { cn } from "@/lib/utils";
import type {
  MemoryPackColor,
  SessionNoteDTO,
  StudyMemoryPack,
} from "@/lib/memory-pack-types";

const GROUP_PALETTE: Record<
  MemoryPackColor,
  { header: string; border: string; soft: string; text: string }
> = {
  sky: {
    header: "bg-sky-600",
    border: "border-sky-200",
    soft: "bg-sky-50",
    text: "text-sky-900",
  },
  indigo: {
    header: "bg-indigo-600",
    border: "border-indigo-200",
    soft: "bg-indigo-50",
    text: "text-indigo-900",
  },
  emerald: {
    header: "bg-emerald-600",
    border: "border-emerald-200",
    soft: "bg-emerald-50",
    text: "text-emerald-900",
  },
  amber: {
    header: "bg-amber-600",
    border: "border-amber-200",
    soft: "bg-amber-50",
    text: "text-amber-900",
  },
  violet: {
    header: "bg-violet-600",
    border: "border-violet-200",
    soft: "bg-violet-50",
    text: "text-violet-900",
  },
  rose: {
    header: "bg-rose-600",
    border: "border-rose-200",
    soft: "bg-rose-50",
    text: "text-rose-900",
  },
};

interface MemoryPackPreviewProps {
  note: SessionNoteDTO;
  onUpdatePack: (updatedPack: StudyMemoryPack) => Promise<void>;
  onMarkSent: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function MemoryPackPreview({
  note,
  onUpdatePack,
  onMarkSent,
  onNotify,
}: MemoryPackPreviewProps) {
  const pack = note.memoryPack;
  const [recallMode, setRecallMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);

  // Quick add flashcard form
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTopic, setNewCardTopic] = useState("");
  const [newCardFront, setNewCardFront] = useState("");
  const [newCardBack, setNewCardBack] = useState("");
  const [newCardHint, setNewCardHint] = useState("");

  const toggleReveal = (id: string) => {
    if (!recallMode) return;
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyZalo = async () => {
    try {
      await navigator.clipboard.writeText(pack.zaloMessage || pack.title);
      setCopiedZalo(true);
      onNotify("Đã copy tin nhắn tóm tắt gửi Zalo!");
      setTimeout(() => setCopiedZalo(false), 2500);
    } catch {
      onNotify("Không thể copy tự động, bạn hãy bôi đen copy thủ công nhé.");
    }
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      const res = await fetch("/api/export/memory-pack-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: note.id }),
      });
      if (!res.ok) {
        onNotify("Xuất file Word thất bại.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `phieu-ghi-nho-${note.id.slice(0, 8)}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify("Đã tải file Word (.docx) thành công!");
    } finally {
      setExportingDocx(false);
    }
  };

  const handleAddFlashcard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardFront.trim() || !newCardBack.trim()) return;
    const nextPack: StudyMemoryPack = {
      ...pack,
      flashcards: [
        ...pack.flashcards,
        {
          id: `fc-custom-${Date.now()}`,
          topic: newCardTopic.trim() || "Ghi nhớ thêm",
          front: newCardFront.trim(),
          back: newCardBack.trim(),
          hint: newCardHint.trim() || undefined,
        },
      ],
    };
    await onUpdatePack(nextPack);
    setCardIdx(nextPack.flashcards.length - 1);
    setFlipped(false);
    setNewCardFront("");
    setNewCardBack("");
    setNewCardHint("");
    setAddingCard(false);
    onNotify("Đã thêm thẻ Flashcard mới.");
  };

  const handleDeleteCurrentCard = async () => {
    if (pack.flashcards.length === 0) return;
    const nextCards = pack.flashcards.filter((_, i) => i !== cardIdx);
    await onUpdatePack({ ...pack, flashcards: nextCards });
    setCardIdx((prev) => Math.max(0, Math.min(prev, nextCards.length - 1)));
    setFlipped(false);
    onNotify("Đã xóa thẻ Flashcard.");
  };

  const handleDeleteMistake = async (id: string) => {
    await onUpdatePack({
      ...pack,
      mistakeAlerts: pack.mistakeAlerts.filter((m) => m.id !== id),
    });
    onNotify("Đã xóa mục cảnh báo lỗi sai.");
  };

  const safeCardIdx = pack.flashcards.length > 0 ? cardIdx % pack.flashcards.length : 0;
  const currentCard = pack.flashcards[safeCardIdx];

  return (
    <div className="space-y-5">
      {/* Sticky Export & Action Bar */}
      <div className="sticky top-0 z-10 rounded-[16px] border border-slate-200 bg-white/95 p-3.5 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/export/memory-pack-html/${note.id}`}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#123b6d] px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-[#0e2f58]"
              title="Tải 1 file HTML tự chứa để gửi thẳng qua Zalo cho học sinh mở trên điện thoại"
            >
              <Download className="h-4 w-4" />
              Tải bản tương tác (.html gửi Zalo)
            </a>
            <a
              href={`/api/export/memory-pack-html/${note.id}?preview=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" />
              Xem như HS
            </a>
            <Link
              href={`/ghi-chu-buoi-hoc/in/${note.id}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              In / PDF A4
            </Link>
            <button
              type="button"
              onClick={handleExportDocx}
              disabled={exportingDocx}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <FileText className="h-4 w-4" />
              {exportingDocx ? "Đang xuất..." : "Word (.docx)"}
            </button>
            <button
              type="button"
              onClick={handleCopyZalo}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-sky-200 bg-sky-50 px-3 py-2 text-[13px] font-semibold text-sky-700 hover:bg-sky-100"
            >
              {copiedZalo ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedZalo ? "Đã copy Zalo" : "Copy tin Zalo"}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRecallMode((v) => !v);
                setRevealedIds({});
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[13px] font-semibold transition-colors",
                recallMode
                  ? "border-amber-500 bg-amber-500 text-white"
                  : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
              )}
            >
              {recallMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {recallMode ? "Đang che công thức" : "Thử che công thức"}
            </button>
            <button
              type="button"
              onClick={onMarkSent}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[13px] font-semibold transition-colors",
                note.status === "SENT"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              <Send className="h-3.5 w-3.5" />
              {note.status === "SENT" ? "Đã gửi HS" : "Đánh dấu đã gửi"}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Card */}
      <div className="rounded-[20px] bg-gradient-to-br from-[#123b6d] via-[#1b5299] to-[#38a3e8] p-6 text-white shadow-md">
        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Phiếu Ghi Nhớ Sau Buổi Học
          </span>
          {pack.studentName && (
            <span className="rounded-full bg-white/15 px-3 py-1 font-medium">
              HS: {pack.studentName}
            </span>
          )}
          <span className="rounded-full bg-white/15 px-3 py-1">Ngày {pack.sessionDate}</span>
          <span className="rounded-full bg-white/15 px-3 py-1">
            {pack.generatedBy === "gemini" ? "Tổng hợp bởi Gemini AI" : "Smart Engine Toán 11"}
          </span>
        </div>
        <h2 className="text-[22px] font-bold leading-snug">{pack.title}</h2>
        <p className="mt-1 text-[13.5px] text-white/85">{pack.subtitle}</p>
      </div>

      {/* 1. Tóm tắt 1 phút */}
      {pack.summaryBullets.length > 0 && (
        <section className="rounded-[16px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-[#123b6d]">
            <BookOpen className="h-5 w-5 text-[#38a3e8]" />
            <h3 className="text-[16px] font-bold">1. Tóm tắt 1 phút — Trọng tâm buổi học</h3>
          </div>
          <ul className="space-y-2 text-[14px] text-slate-700">
            {pack.summaryBullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#38a3e8]" />
                <MathText text={b} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 2. Nhóm công thức siêu nhớ */}
      <div className="space-y-4">
        {pack.formulaGroups.map((group) => {
          const palette = GROUP_PALETTE[group.color] || GROUP_PALETTE.sky;
          return (
            <section
              key={group.id}
              className={cn("overflow-hidden rounded-[18px] border bg-white shadow-xs", palette.border)}
            >
              <div className={cn("flex items-center justify-between gap-3 px-5 py-3.5 text-white", palette.header)}>
                <div>
                  <h3 className="text-[16px] font-bold">{group.topic}</h3>
                  <p className="text-[12.5px] text-white/90">{group.tagline}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-[12px] font-bold">
                  {group.items.length} công thức
                </span>
              </div>

              {group.mnemonic && (
                <div className={cn("border-b px-5 py-3 text-[13.5px]", palette.soft, palette.border, palette.text)}>
                  <strong className="mr-1.5">🧠 Mẹo nhớ nhanh:</strong>
                  <MathText text={group.mnemonic} />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
                {group.items.map((item) => {
                  const isHidden = recallMode && !revealedIds[item.id];
                  return (
                    <div
                      key={item.id}
                      className="rounded-[14px] border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="mb-2 text-[13.5px] font-bold text-[#123b6d]">{item.name}</div>
                      {item.latex && (
                        <div
                          onClick={() => toggleReveal(item.id)}
                          title={recallMode ? "Bấm để hiện/ẩn công thức" : undefined}
                          className={cn(
                            "mb-2 overflow-x-auto rounded-[10px] border border-dashed border-slate-300 bg-white px-2.5 py-2 text-center text-[13.5px] transition-all",
                            recallMode && "cursor-pointer select-none",
                            isHidden && "blur-[6px] hover:blur-[4px]"
                          )}
                        >
                          <MathFormula latex={item.latex} displayMode />
                        </div>
                      )}
                      {item.tip && (
                        <div className="text-[12.5px] text-slate-600">
                          <span className="mr-1">💡</span>
                          <MathText text={item.tip} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* 3. Bảng so sánh song song */}
      {pack.comparisonTables.map((tbl) => (
        <section key={tbl.id} className="rounded-[16px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-1 flex items-center gap-2 text-[#123b6d]">
            <Scale className="h-5 w-5 text-indigo-600" />
            <h3 className="text-[16px] font-bold">{tbl.title}</h3>
          </div>
          {tbl.subtitle && <p className="mb-3 text-[13px] text-slate-500">{tbl.subtitle}</p>}
          <div className="overflow-x-auto rounded-[12px] border border-slate-200">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="bg-[#123b6d] text-white">
                  <th className="px-3.5 py-2.5 font-semibold">Tiêu chí</th>
                  {tbl.columns.map((col, idx) => (
                    <th key={idx} className="px-3.5 py-2.5 font-semibold">
                      <MathText text={col} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tbl.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="bg-white">
                    <td className="w-1/4 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-800">
                      <MathText text={row.criteria} />
                    </td>
                    {row.values.map((val, cIdx) => {
                      const cellKey = `${tbl.id}-${rIdx}-${cIdx}`;
                      const isHidden = recallMode && !revealedIds[cellKey];
                      return (
                        <td
                          key={cIdx}
                          onClick={() => toggleReveal(cellKey)}
                          className={cn(
                            "px-3.5 py-2.5 text-slate-800 transition-all",
                            recallMode && "cursor-pointer select-none",
                            isHidden && "blur-[6px]"
                          )}
                        >
                          <MathText text={val} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {/* 4. Sơ đồ nhận diện dạng bài */}
      {pack.decisionFlows.map((flow) => (
        <section key={flow.id} className="rounded-[16px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-1 flex items-center gap-2 text-[#123b6d]">
            <Compass className="h-5 w-5 text-emerald-600" />
            <h3 className="text-[16px] font-bold">{flow.title}</h3>
          </div>
          {flow.subtitle && <p className="mb-3.5 text-[13px] text-slate-500">{flow.subtitle}</p>}
          <div className="space-y-3">
            {flow.cases.map((c, idx) => (
              <div
                key={c.id}
                className="rounded-[14px] border border-slate-200 border-l-4 border-l-emerald-600 bg-slate-50/70 p-4"
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[12px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <div className="flex-1 text-[14px] font-bold text-slate-900">
                    <MathText text={c.pattern} />
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-800">
                    {c.badge}
                  </span>
                </div>
                <div className="mb-2 text-[13.5px] font-medium text-emerald-800">
                  → Cách xử lý: <MathText text={c.method} />
                </div>
                {c.steps.length > 0 && (
                  <ol className="mb-2 list-decimal space-y-1 pl-5 text-[13px] text-slate-700">
                    {c.steps.map((s, si) => (
                      <li key={si}>
                        <MathText text={s} />
                      </li>
                    ))}
                  </ol>
                )}
                {c.miniExample && (
                  <div className="overflow-x-auto rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800">
                    <strong className="mr-1 text-[#123b6d]">Ví dụ nhanh:</strong>
                    <MathText text={c.miniExample} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* 5. Cảnh báo bẫy hay sai */}
      {pack.mistakeAlerts.length > 0 && (
        <section className="rounded-[16px] border border-rose-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-rose-700">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-[16px] font-bold">Góc Cảnh Báo &ldquo;Bẫy Hay Sai&rdquo;</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pack.mistakeAlerts.map((m) => (
              <div
                key={m.id}
                className="relative rounded-[14px] border border-rose-200 bg-rose-50/60 p-3.5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                    {m.topic}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteMistake(m.id)}
                    className="rounded p-1 text-rose-400 hover:bg-rose-100 hover:text-rose-700"
                    title="Xóa cảnh báo này"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mb-1.5 rounded-[8px] bg-white px-2.5 py-2 text-[13px] text-rose-800">
                  <strong className="mr-1">❌ Hay sai:</strong>
                  <MathText text={m.wrong} />
                </div>
                <div className="mb-1.5 rounded-[8px] bg-emerald-50 px-2.5 py-2 text-[13px] text-emerald-800">
                  <strong className="mr-1">✅ Đúng:</strong>
                  <MathText text={m.right} />
                </div>
                <div className="text-[12.5px] text-slate-600">
                  <MathText text={m.reason} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Bộ thẻ Flashcard tương tác */}
      <section className="rounded-[16px] border border-blue-200 bg-gradient-to-br from-slate-50 to-blue-50/70 p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold text-[#123b6d]">
              ⚡ Bộ Thẻ Flashcard Tự Dò Bài ({pack.flashcards.length} thẻ)
            </h3>
            <p className="text-[12.5px] text-slate-500">
              Bấm vào thẻ để lật thử giống hệt trải nghiệm học sinh xem trên điện thoại
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddingCard((v) => !v)}
            className="inline-flex items-center gap-1 rounded-[10px] border border-blue-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#123b6d] hover:bg-blue-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm thẻ
          </button>
        </div>

        {addingCard && (
          <form
            onSubmit={handleAddFlashcard}
            className="mb-4 space-y-2.5 rounded-[14px] border border-blue-200 bg-white p-4"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                value={newCardTopic}
                onChange={(e) => setNewCardTopic(e.target.value)}
                placeholder="Chủ đề (VD: Lượng giác, Lim...)"
                className="rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
              />
              <input
                value={newCardHint}
                onChange={(e) => setNewCardHint(e.target.value)}
                placeholder="Gợi ý ngắn (không bắt buộc)"
                className="rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
              />
            </div>
            <input
              required
              value={newCardFront}
              onChange={(e) => setNewCardFront(e.target.value)}
              placeholder="Mặt trước — Câu hỏi (hỗ trợ LaTeX $...$)"
              className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
            />
            <textarea
              required
              rows={2}
              value={newCardBack}
              onChange={(e) => setNewCardBack(e.target.value)}
              placeholder="Mặt sau — Đáp án / Công thức (hỗ trợ LaTeX $...$)"
              className="w-full rounded-[10px] border border-slate-200 px-3 py-2 text-[13px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingCard(false)}
                className="rounded-[8px] border border-slate-200 px-3 py-1.5 text-[12.5px] text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-[8px] bg-[#123b6d] px-3.5 py-1.5 text-[12.5px] font-semibold text-white"
              >
                Lưu thẻ
              </button>
            </div>
          </form>
        )}

        {currentCard ? (
          <div>
            <div className="mb-2 flex items-center justify-between text-[12.5px] text-slate-600">
              <span className="font-semibold text-[#123b6d]">Chủ đề: {currentCard.topic}</span>
              <span>
                Thẻ {safeCardIdx + 1} / {pack.flashcards.length}
              </span>
            </div>
            <div
              onClick={() => setFlipped((v) => !v)}
              className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-[16px] border-2 border-blue-200 bg-white p-6 text-center shadow-xs transition-transform hover:-translate-y-0.5"
            >
              <span
                className={cn(
                  "mb-3 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                  flipped ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                )}
              >
                {flipped ? "Đáp án & Công thức" : "Câu hỏi tự kiểm tra"}
              </span>
              <div className="max-w-full overflow-x-auto text-[15.5px] text-slate-900">
                <MathText text={flipped ? currentCard.back : currentCard.front} />
              </div>
              {!flipped && currentCard.hint && (
                <p className="mt-2.5 text-[12.5px] italic text-slate-500">
                  Gợi ý: {currentCard.hint}
                </p>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCardIdx((safeCardIdx - 1 + pack.flashcards.length) % pack.flashcards.length);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" /> Trước
              </button>
              <button
                type="button"
                onClick={() => setFlipped((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#123b6d] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0e2f58]"
              >
                <RotateCw className="h-3.5 w-3.5" /> Lật thẻ
              </button>
              <button
                type="button"
                onClick={() => {
                  setCardIdx((safeCardIdx + 1) % pack.flashcards.length);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Tiếp <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDeleteCurrentCard}
                className="inline-flex items-center gap-1 rounded-[10px] border border-rose-200 bg-white px-2.5 py-1.5 text-[12.5px] text-rose-600 hover:bg-rose-50"
                title="Xóa thẻ hiện tại"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <p className="py-4 text-center text-[13.5px] text-slate-500">
            Chưa có thẻ Flashcard. Bấm &ldquo;Thêm thẻ&rdquo; để tạo mới.
          </p>
        )}
      </section>

      {/* 7. Checklist & Bài tập về nhà */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-[16px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            <h3 className="text-[15.5px] font-bold">Checklist tự đánh dấu &ldquo;Đã thuộc&rdquo;</h3>
          </div>
          <ul className="space-y-2 text-[13.5px] text-slate-700">
            {pack.checklist.map((c, i) => (
              <li key={i} className="flex items-start gap-2 rounded-[10px] bg-slate-50 px-3 py-2">
                <span className="mt-0.5 text-emerald-600">☐</span>
                <MathText text={c} />
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[16px] border border-blue-200 bg-blue-50/50 p-5 shadow-xs">
          <h3 className="mb-2 text-[15.5px] font-bold text-[#123b6d]">📝 Bài tập & Dặn dò về nhà</h3>
          <div className="whitespace-pre-line text-[13.5px] leading-relaxed text-slate-700">
            {pack.homework ? (
              <MathText text={pack.homework} />
            ) : (
              <span className="italic text-slate-500">Chưa nhập bài tập về nhà.</span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
