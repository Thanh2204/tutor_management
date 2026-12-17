import katex from "katex";
import type { MemoryPackColor, StudyMemoryPack } from "@/lib/memory-pack-types";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderLatexInline(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return `<code>${escapeHtml(latex)}</code>`;
  }
}

/** Chuyển văn bản có chứa $...$ hoặc $$...$$ và **bold** sang HTML có KaTeX dựng sẵn */
export function renderRichMathHtml(text: string): string {
  if (!text) return "";
  const lines = text.split(/\r?\n/);
  return lines
    .map((line) => {
      // Split by $$...$$ or $...$
      const parts = line.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g);
      return parts
        .map((part) => {
          if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
            return renderLatexInline(part.slice(2, -2), true);
          }
          if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
            return renderLatexInline(part.slice(1, -1), false);
          }
          // Escape HTML then apply **bold**
          const escaped = escapeHtml(part);
          return escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        })
        .join("");
    })
    .join("<br />");
}

const COLOR_STYLES: Record<
  MemoryPackColor,
  { border: string; headerBg: string; badgeBg: string; badgeText: string; softBg: string }
> = {
  sky: {
    border: "#bae6fd",
    headerBg: "#0284c7",
    badgeBg: "#e0f2fe",
    badgeText: "#0369a1",
    softBg: "#f0f9ff",
  },
  indigo: {
    border: "#c7d2fe",
    headerBg: "#4338ca",
    badgeBg: "#e0e7ff",
    badgeText: "#3730a3",
    softBg: "#eef2ff",
  },
  emerald: {
    border: "#a7f3d0",
    headerBg: "#059669",
    badgeBg: "#d1fae5",
    badgeText: "#065f46",
    softBg: "#ecfdf5",
  },
  amber: {
    border: "#fde68a",
    headerBg: "#d97706",
    badgeBg: "#fef3c7",
    badgeText: "#92400e",
    softBg: "#fffbeb",
  },
  violet: {
    border: "#ddd6fe",
    headerBg: "#7c3aed",
    badgeBg: "#ede9fe",
    badgeText: "#5b21b6",
    softBg: "#f5f3ff",
  },
  rose: {
    border: "#fecdd3",
    headerBg: "#e11d48",
    badgeBg: "#ffe4e6",
    badgeText: "#9f1239",
    softBg: "#fff1f2",
  },
};

export function renderInteractiveMemoryPackHtml(pack: StudyMemoryPack, storageKey: string): string {
  const formulaGroupsHtml = pack.formulaGroups
    .map((group) => {
      const palette = COLOR_STYLES[group.color] || COLOR_STYLES.sky;
      const itemsHtml = group.items
        .map(
          (item) => `
          <div class="formula-card">
            <div class="formula-name">${escapeHtml(item.name)}</div>
            ${
              item.latex
                ? `<div class="formula-math recall-target" onclick="this.classList.toggle('revealed')" title="Chạm để hiện/ẩn công thức">${renderLatexInline(
                    item.latex,
                    true
                  )}</div>`
                : ""
            }
            ${item.tip ? `<div class="formula-tip">💡 ${renderRichMathHtml(item.tip)}</div>` : ""}
          </div>`
        )
        .join("");

      return `
      <section class="group-section" style="border-color: ${palette.border};">
        <div class="group-header" style="background: ${palette.headerBg};">
          <div>
            <h3>${escapeHtml(group.topic)}</h3>
            <p>${escapeHtml(group.tagline)}</p>
          </div>
          <span class="group-count">${group.items.length} công thức</span>
        </div>
        ${
          group.mnemonic
            ? `<div class="mnemonic-box" style="background: ${palette.softBg}; color: ${palette.badgeText}; border-color: ${palette.border};">
                <strong>🧠 Mẹo nhớ nhanh:</strong> ${renderRichMathHtml(group.mnemonic)}
              </div>`
            : ""
        }
        <div class="formula-grid">${itemsHtml}</div>
      </section>`;
    })
    .join("");

  const comparisonHtml = pack.comparisonTables
    .map(
      (tbl) => `
      <section class="card-block">
        <h2 class="section-title">⚖️ ${escapeHtml(tbl.title)}</h2>
        ${tbl.subtitle ? `<p class="section-sub">${escapeHtml(tbl.subtitle)}</p>` : ""}
        <div class="table-wrap">
          <table class="cmp-table">
            <thead>
              <tr>
                <th>Tiêu chí</th>
                ${tbl.columns.map((c) => `<th>${renderRichMathHtml(c)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${tbl.rows
                .map(
                  (r) => `
                <tr>
                  <td class="criteria-col">${renderRichMathHtml(r.criteria)}</td>
                  ${r.values
                    .map(
                      (v, cIdx) =>
                        `<td class="value-col recall-target" onclick="this.classList.toggle('revealed')">
                          <div class="mobile-col-label">${renderRichMathHtml(tbl.columns[cIdx] || "")}</div>
                          <div class="cell-val">${renderRichMathHtml(v)}</div>
                        </td>`
                    )
                    .join("")}
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </section>`
    )
    .join("");

  const decisionHtml = pack.decisionFlows
    .map(
      (flow) => `
      <section class="card-block">
        <h2 class="section-title">🧭 ${escapeHtml(flow.title)}</h2>
        ${flow.subtitle ? `<p class="section-sub">${escapeHtml(flow.subtitle)}</p>` : ""}
        <div class="decision-list">
          ${flow.cases
            .map(
              (c, idx) => `
            <div class="decision-item">
              <div class="decision-top">
                <span class="decision-num">${idx + 1}</span>
                <div class="decision-pattern">${renderRichMathHtml(c.pattern)}</div>
                <span class="decision-badge">${escapeHtml(c.badge)}</span>
              </div>
              <div class="decision-method"><strong>→ Cách xử lý:</strong> ${renderRichMathHtml(c.method)}</div>
              ${
                c.steps.length > 0
                  ? `<ol class="decision-steps">${c.steps
                      .map((s) => `<li>${renderRichMathHtml(s)}</li>`)
                      .join("")}</ol>`
                  : ""
              }
              ${
                c.miniExample
                  ? `<div class="decision-example"><strong>Ví dụ nhanh:</strong> ${renderRichMathHtml(
                      c.miniExample
                    )}</div>`
                  : ""
              }
            </div>`
            )
            .join("")}
        </div>
      </section>`
    )
    .join("");

  const mistakesHtml =
    pack.mistakeAlerts.length > 0
      ? `
      <section class="card-block">
        <h2 class="section-title">⚠️ Góc Cảnh Báo "Bẫy Hay Sai"</h2>
        <p class="section-sub">Tránh những lỗi kinh điển dưới đây là em đã giữ trọn điểm phần này!</p>
        <div class="mistake-grid">
          ${pack.mistakeAlerts
            .map(
              (m) => `
            <div class="mistake-card">
              <div class="mistake-topic">${escapeHtml(m.topic)}</div>
              <div class="mistake-wrong"><strong>❌ Hay sai:</strong> ${renderRichMathHtml(m.wrong)}</div>
              <div class="mistake-right"><strong>✅ Đúng phải là:</strong> ${renderRichMathHtml(m.right)}</div>
              <div class="mistake-reason">💬 ${renderRichMathHtml(m.reason)}</div>
            </div>`
            )
            .join("")}
        </div>
      </section>`
      : "";

  const serializedFlashcards = JSON.stringify(
    pack.flashcards.map((fc) => ({
      id: fc.id,
      topic: fc.topic,
      frontHtml: renderRichMathHtml(fc.front),
      backHtml: renderRichMathHtml(fc.back),
      hint: fc.hint || "",
    }))
  ).replace(/</g, "\\u003c");

  const checklistHtml = pack.checklist
    .map(
      (item, idx) => `
      <label class="check-item">
        <input type="checkbox" data-check-idx="${idx}" onchange="toggleCheck(${idx}, this.checked)" />
        <span>${renderRichMathHtml(item)}</span>
      </label>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pack.title)} — Phiếu Ghi Nhớ</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100%;
      overflow-x: hidden;
      -webkit-text-size-adjust: 100%;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      line-height: 1.55;
      padding: 16px;
    }
    .container {
      width: 100%;
      max-width: 960px;
      margin: 0 auto;
    }
    .hero {
      background: linear-gradient(135deg, #123b6d 0%, #1d5ca8 65%, #38a3e8 100%);
      color: #fff;
      border-radius: 20px;
      padding: 24px 26px;
      box-shadow: 0 10px 30px rgba(18, 59, 109, 0.18);
      margin-bottom: 18px;
      max-width: 100%;
    }
    .hero-meta {
      display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; font-size: 12px;
    }
    .hero-pill {
      background: rgba(255,255,255,0.18); padding: 4px 10px; border-radius: 999px; font-weight: 600;
    }
    .hero h1 { margin: 0 0 6px; font-size: 24px; line-height: 1.3; word-break: break-word; }
    .hero p { margin: 0; opacity: 0.92; font-size: 14px; }
    .toolbar {
      position: sticky; top: 10px; z-index: 20;
      display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
      background: rgba(255,255,255,0.96); backdrop-filter: blur(8px);
      border: 1px solid #cbd5e1; border-radius: 14px; padding: 10px 14px; margin-bottom: 18px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
      max-width: 100%;
    }
    .toolbar-btns { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .btn {
      border: 0; border-radius: 10px; padding: 9px 14px; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: all 0.15s ease; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      touch-action: manipulation;
    }
    .btn-primary { background: #123b6d; color: #fff; }
    .btn-primary:hover { background: #0f3059; }
    .btn-recall { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
    .btn-recall.active { background: #d97706; color: #fff; border-color: #d97706; }
    .btn-outline { background: #fff; color: #334155; border: 1px solid #cbd5e1; }
    .btn-outline:hover { background: #f8fafc; }
    .card-block {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 18px;
      padding: 20px 22px; margin-bottom: 18px; box-shadow: 0 2px 8px rgba(15,23,42,0.03);
      max-width: 100%; min-width: 0; overflow: hidden;
    }
    .section-title { margin: 0 0 4px; font-size: 18px; color: #123b6d; line-height: 1.35; }
    .section-sub { margin: 0 0 14px; font-size: 13px; color: #64748b; }
    .summary-list { margin: 0; padding-left: 20px; }
    .summary-list li { margin-bottom: 6px; font-size: 14px; color: #1e293b; word-break: break-word; }
    .group-section {
      background: #fff; border: 1.5px solid #cbd5e1; border-radius: 18px; overflow: hidden;
      margin-bottom: 18px; box-shadow: 0 2px 8px rgba(15,23,42,0.04);
      max-width: 100%; min-width: 0;
    }
    .group-header {
      color: #fff; padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .group-header h3 { margin: 0; font-size: 17px; line-height: 1.35; }
    .group-header p { margin: 2px 0 0; font-size: 12.5px; opacity: 0.92; }
    .group-count {
      background: rgba(255,255,255,0.22); padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; flex-shrink: 0;
    }
    .mnemonic-box {
      padding: 12px 20px; font-size: 13.5px; border-bottom: 1px solid #e2e8f0; word-break: break-word;
    }
    .formula-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 16px;
    }
    .formula-card {
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px;
      min-width: 0; max-width: 100%; overflow: hidden;
    }
    .formula-name { font-weight: 700; font-size: 13.5px; color: #123b6d; margin-bottom: 8px; }
    .formula-math {
      background: #fff; border: 1px dashed #cbd5e1; border-radius: 10px; padding: 10px 10px;
      overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%;
      margin-bottom: 8px; text-align: center; transition: all 0.2s ease;
      font-size: 0.92em;
    }
    .formula-math .katex-display { margin: 0.15em 0; overflow-x: auto; overflow-y: hidden; max-width: 100%; }
    .formula-tip { font-size: 12.5px; color: #475569; word-break: break-word; }
    body.recall-mode .recall-target {
      filter: blur(7px); cursor: pointer; user-select: none; position: relative;
    }
    body.recall-mode .recall-target:hover { filter: blur(5px); }
    body.recall-mode .recall-target.revealed { filter: none; }
    .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%; }
    .cmp-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .cmp-table th, .cmp-table td { border: 1px solid #e2e8f0; padding: 10px 12px; text-align: left; vertical-align: middle; }
    .cmp-table th { background: #123b6d; color: #fff; font-weight: 600; }
    .cmp-table .criteria-col { font-weight: 700; background: #f8fafc; color: #1e293b; width: 24%; }
    .mobile-col-label { display: none; }
    .decision-list { display: flex; flex-direction: column; gap: 12px; }
    .decision-item {
      border: 1px solid #e2e8f0; border-left: 4px solid #059669; border-radius: 14px; padding: 14px 16px; background: #f8fafc;
      min-width: 0; max-width: 100%; overflow: hidden;
    }
    .decision-top { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
    .decision-num {
      width: 24px; height: 24px; border-radius: 999px; background: #059669; color: #fff;
      display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; margin-top: 1px;
    }
    .decision-pattern { font-weight: 700; font-size: 14px; color: #0f172a; flex: 1; min-width: 0; word-break: break-word; }
    .decision-badge {
      background: #d1fae5; color: #065f46; font-size: 11.5px; font-weight: 700; padding: 3px 9px; border-radius: 999px; flex-shrink: 0;
    }
    .decision-method { font-size: 13.5px; color: #0f766e; margin-bottom: 6px; word-break: break-word; }
    .decision-steps { margin: 4px 0 8px; padding-left: 20px; font-size: 13px; color: #334155; }
    .decision-steps li { margin-bottom: 4px; word-break: break-word; }
    .decision-example {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 12px; font-size: 13px;
      overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%;
    }
    .mistake-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; }
    .mistake-card {
      border: 1px solid #fecdd3; background: #fff1f2; border-radius: 14px; padding: 14px;
      min-width: 0; max-width: 100%; overflow: hidden;
    }
    .mistake-topic { font-size: 11.5px; font-weight: 700; text-transform: uppercase; color: #be123c; margin-bottom: 6px; }
    .mistake-wrong {
      background: #fff; border-radius: 8px; padding: 8px 10px; font-size: 13px; color: #9f1239; margin-bottom: 6px;
      overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%;
    }
    .mistake-right {
      background: #ecfdf5; border-radius: 8px; padding: 8px 10px; font-size: 13px; color: #065f46; margin-bottom: 6px;
      overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%;
    }
    .mistake-reason { font-size: 12.5px; color: #475569; word-break: break-word; }
    .flashcard-stage {
      background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
      border: 1.5px solid #bfdbfe; border-radius: 16px; padding: 20px; text-align: center;
      max-width: 100%; overflow: hidden;
    }
    .fc-meta { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; font-size: 12.5px; color: #475569; }
    .fc-card {
      background: #fff; border: 1.5px solid #93c5fd; border-radius: 16px; min-height: 170px;
      padding: 22px 18px; display: flex; flex-direction: column; justify-content: center; align-items: center;
      cursor: pointer; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.08); transition: transform 0.15s ease;
      max-width: 100%; min-width: 0; overflow: hidden;
    }
    .fc-card:hover { transform: translateY(-2px); }
    .fc-side-tag {
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
      padding: 3px 10px; border-radius: 999px; margin-bottom: 12px;
    }
    .fc-front-tag { background: #dbeafe; color: #1d4ed8; }
    .fc-back-tag { background: #d1fae5; color: #047857; }
    .fc-content {
      font-size: 16px; color: #0f172a; width: 100%; max-width: 100%;
      overflow-x: auto; -webkit-overflow-scrolling: touch; word-break: break-word;
    }
    .fc-hint { margin-top: 10px; font-size: 12.5px; color: #64748b; font-style: italic; }
    .fc-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 14px; }
    .check-list { display: flex; flex-direction: column; gap: 8px; }
    .check-item {
      display: flex; align-items: flex-start; gap: 10px; background: #f8fafc; border: 1px solid #e2e8f0;
      padding: 10px 12px; border-radius: 10px; cursor: pointer; font-size: 13.5px; word-break: break-word;
    }
    .check-item input { margin-top: 3px; width: 16px; height: 16px; accent-color: #059669; flex-shrink: 0; }
    .homework-box {
      background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 14px; padding: 14px 16px; font-size: 14px; color: #1e3a8a; word-break: break-word;
    }
    .footer { text-align: center; font-size: 12px; color: #64748b; padding: 12px 0 24px; }

    /* Mobile-first polish (<= 640px) */
    @media (max-width: 640px) {
      body { padding: 10px; }
      .hero { padding: 18px 16px; border-radius: 16px; margin-bottom: 12px; }
      .hero h1 { font-size: 19px; line-height: 1.35; }
      .hero p { font-size: 13px; }
      .hero-pill { font-size: 11px; padding: 3px 9px; }
      .toolbar {
        position: static;
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
        padding: 10px 12px;
        margin-bottom: 14px;
      }
      .toolbar-btns { flex-direction: column; align-items: stretch; width: 100%; }
      .toolbar .btn { width: 100%; padding: 10px 12px; font-size: 13px; }
      #progressBadge { text-align: center; font-size: 12px !important; }
      .card-block { padding: 15px 14px; border-radius: 14px; margin-bottom: 14px; }
      .section-title { font-size: 16px; }
      .section-sub { font-size: 12.5px; margin-bottom: 10px; }
      .summary-list { padding-left: 18px; }
      .summary-list li { font-size: 13.5px; }
      .group-section { border-radius: 14px; margin-bottom: 14px; }
      .group-header { flex-direction: column; align-items: flex-start; gap: 6px; padding: 12px 14px; }
      .group-header h3 { font-size: 15.5px; }
      .group-header p { font-size: 12px; }
      .mnemonic-box { padding: 10px 14px; font-size: 13px; }
      .formula-grid { grid-template-columns: 1fr; padding: 12px; gap: 10px; }
      .formula-card { padding: 12px; border-radius: 12px; }
      .formula-math { padding: 8px 8px; text-align: center; font-size: 0.86em; }
      .katex { font-size: 0.88em; }
      .decision-item { padding: 12px; border-radius: 12px; }
      .decision-pattern { font-size: 13.5px; }
      .decision-steps { padding-left: 18px; font-size: 12.5px; }
      .mistake-grid { grid-template-columns: 1fr; gap: 10px; }
      .mistake-card { padding: 12px; border-radius: 12px; }

      /* Biến bảng so sánh thành dạng thẻ dọc gọn đẹp trên điện thoại */
      .cmp-table, .cmp-table tbody, .cmp-table tr, .cmp-table td { display: block; width: 100%; }
      .cmp-table thead { display: none; }
      .cmp-table tr {
        border: 1px solid #cbd5e1;
        border-radius: 12px;
        overflow: hidden;
        margin-bottom: 10px;
        background: #fff;
      }
      .cmp-table td { border: 0; border-top: 1px solid #e2e8f0; padding: 9px 12px; }
      .cmp-table .criteria-col {
        width: 100%;
        border-top: 0;
        background: #123b6d;
        color: #fff;
        font-size: 13px;
      }
      .mobile-col-label {
        display: block;
        font-size: 11.5px;
        font-weight: 700;
        color: #0369a1;
        margin-bottom: 4px;
      }
      .cell-val { overflow-x: auto; -webkit-overflow-scrolling: touch; font-size: 13px; }

      .flashcard-stage { padding: 14px 12px; border-radius: 14px; }
      .fc-card { min-height: 150px; padding: 18px 14px; }
      .fc-content { font-size: 14.5px; }
      .fc-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .fc-actions .btn { width: 100%; padding: 9px 8px; font-size: 12.5px; }
    }

    @media print {
      body { background: #fff; padding: 0; }
      .toolbar, .flashcard-block { display: none !important; }
      .card-block, .group-section, .formula-card, .decision-item, .mistake-card { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="hero">
      <div class="hero-meta">
        <span class="hero-pill">📚 Phiếu Ghi Nhớ Sau Buổi Học</span>
        ${pack.studentName ? `<span class="hero-pill">👤 Học sinh: ${escapeHtml(pack.studentName)}</span>` : ""}
        <span class="hero-pill">📅 Ngày ${escapeHtml(pack.sessionDate)}</span>
        <span class="hero-pill">👩‍🏫 ${escapeHtml(pack.tutorName)}</span>
      </div>
      <h1>${escapeHtml(pack.title)}</h1>
      <p>${escapeHtml(pack.subtitle)}</p>
    </header>

    <div class="toolbar">
      <div class="toolbar-btns">
        <button id="recallBtn" class="btn btn-recall" onclick="toggleRecallMode()">🙈 Bật chế độ Che công thức (Tự dò bài)</button>
        <button class="btn btn-outline" onclick="window.print()">🖨️ In / Lưu PDF</button>
      </div>
      <div id="progressBadge" style="font-size:12.5px; font-weight:700; color:#059669;"></div>
    </div>

    <section class="card-block">
      <h2 class="section-title">🎯 Tóm Tắt 1 Phút — Trọng Tâm Buổi Học</h2>
      <p class="section-sub">Đọc nhanh 4 ý cốt lõi trước khi học chi tiết từng công thức</p>
      <ul class="summary-list">
        ${pack.summaryBullets.map((b) => `<li>${renderRichMathHtml(b)}</li>`).join("")}
      </ul>
    </section>

    ${formulaGroupsHtml}
    ${comparisonHtml}
    ${decisionHtml}
    ${mistakesHtml}

    ${
      pack.flashcards.length > 0
        ? `
    <section class="card-block flashcard-block">
      <h2 class="section-title">⚡ Bộ Thẻ Flashcard Tự Dò Bài (5 Phút)</h2>
      <p class="section-sub">Chạm vào thẻ để lật xem đáp án. Thử đọc to công thức trước khi lật nhé!</p>
      <div class="flashcard-stage">
        <div class="fc-meta">
          <span id="fcTopic" style="font-weight:700; color:#123b6d;"></span>
          <span id="fcCounter"></span>
        </div>
        <div class="fc-card" onclick="flipCard()">
          <span id="fcTag" class="fc-side-tag fc-front-tag">Câu hỏi</span>
          <div id="fcContent" class="fc-content"></div>
          <div id="fcHint" class="fc-hint"></div>
        </div>
        <div class="fc-actions">
          <button class="btn btn-outline" onclick="prevCard()">← Thẻ trước</button>
          <button class="btn btn-primary" onclick="flipCard()">🔄 Lật thẻ</button>
          <button id="fcMasterBtn" class="btn btn-outline" onclick="toggleMastered()">✅ Đánh dấu đã thuộc</button>
          <button class="btn btn-outline" onclick="nextCard()">Thẻ tiếp →</button>
        </div>
      </div>
    </section>`
        : ""
    }

    <section class="card-block">
      <h2 class="section-title">✅ Checklist Tự Đánh Dấu "Đã Thuộc"</h2>
      <p class="section-sub">Hoàn thành đủ các mục dưới đây trước buổi học tới nhé!</p>
      <div class="check-list">${checklistHtml}</div>
    </section>

    ${
      pack.homework
        ? `
    <section class="card-block">
      <h2 class="section-title">📝 Bài Tập & Dặn Dò Về Nhà</h2>
      <div class="homework-box">${renderRichMathHtml(pack.homework)}</div>
    </section>`
        : ""
    }

    <div class="footer">
      Tạo từ Math Tutor Workspace • Toán 11 KNTT • Mở được mọi lúc trên điện thoại & máy tính
    </div>
  </div>

  <script>
    const STORAGE_KEY = ${JSON.stringify(`math_memory_pack_${storageKey}`)};
    const CARDS = ${serializedFlashcards};
    let state = { mastered: {}, checked: {} };
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) state = Object.assign(state, JSON.parse(saved));
    } catch (e) {}

    let cardIdx = 0;
    let showingBack = false;

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      updateProgress();
    }

    function toggleRecallMode() {
      const active = document.body.classList.toggle('recall-mode');
      const btn = document.getElementById('recallBtn');
      btn.classList.toggle('active', active);
      btn.textContent = active
        ? '👀 Tắt chế độ Che công thức (Hiện tất cả)'
        : '🙈 Bật chế độ Che công thức (Tự dò bài)';
      if (!active) {
        document.querySelectorAll('.recall-target.revealed').forEach(el => el.classList.remove('revealed'));
      }
    }

    function renderCard() {
      if (!CARDS.length) return;
      const c = CARDS[cardIdx];
      document.getElementById('fcTopic').textContent = 'Chủ đề: ' + c.topic;
      document.getElementById('fcCounter').textContent = 'Thẻ ' + (cardIdx + 1) + ' / ' + CARDS.length;
      const tag = document.getElementById('fcTag');
      const content = document.getElementById('fcContent');
      const hint = document.getElementById('fcHint');
      if (showingBack) {
        tag.textContent = 'Đáp án & Công thức';
        tag.className = 'fc-side-tag fc-back-tag';
        content.innerHTML = c.backHtml;
        hint.textContent = 'Chạm vào thẻ để quay lại câu hỏi';
      } else {
        tag.textContent = 'Câu hỏi tự kiểm tra';
        tag.className = 'fc-side-tag fc-front-tag';
        content.innerHTML = c.frontHtml;
        hint.textContent = c.hint ? ('Gợi ý: ' + c.hint) : 'Chạm vào thẻ để lật xem đáp án';
      }
      const mBtn = document.getElementById('fcMasterBtn');
      const isMastered = Boolean(state.mastered[c.id]);
      mBtn.textContent = isMastered ? '🌟 Đã thuộc thẻ này' : '✅ Đánh dấu đã thuộc';
      mBtn.style.background = isMastered ? '#d1fae5' : '#fff';
      mBtn.style.color = isMastered ? '#065f46' : '#334155';
    }

    function flipCard() { showingBack = !showingBack; renderCard(); }
    function nextCard() { cardIdx = (cardIdx + 1) % CARDS.length; showingBack = false; renderCard(); }
    function prevCard() { cardIdx = (cardIdx - 1 + CARDS.length) % CARDS.length; showingBack = false; renderCard(); }
    function toggleMastered() {
      if (!CARDS.length) return;
      const id = CARDS[cardIdx].id;
      state.mastered[id] = !state.mastered[id];
      saveState();
      renderCard();
    }

    function toggleCheck(idx, val) {
      state.checked[idx] = val;
      saveState();
    }

    function updateProgress() {
      const mCount = CARDS.filter(c => state.mastered[c.id]).length;
      const cEls = document.querySelectorAll('input[data-check-idx]');
      let cCount = 0;
      cEls.forEach(el => {
        const idx = el.getAttribute('data-check-idx');
        el.checked = Boolean(state.checked[idx]);
        if (el.checked) cCount++;
      });
      const badge = document.getElementById('progressBadge');
      if (badge) {
        badge.textContent = 'Tiến độ: ' + mCount + '/' + CARDS.length + ' thẻ đã thuộc • ' + cCount + '/' + cEls.length + ' mục hoàn thành';
      }
    }

    renderCard();
    updateProgress();
  </script>
</body>
</html>`;
}
