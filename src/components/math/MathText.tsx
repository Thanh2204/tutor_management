"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathFormula({ latex, displayMode = false, className = "" }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

interface MathTextProps {
  text: string;
  className?: string;
}

type InlineToken =
  | { type: "text"; content: string }
  | { type: "inline"; content: string }
  | { type: "bold_marker" };

type BlockToken =
  | { type: "display"; content: string }
  | { type: "newline" }
  | { type: "inline_group"; tokens: InlineToken[] };

type RenderedNode =
  | { type: "text"; content: string }
  | { type: "inline"; content: string }
  | { type: "bold"; children: Array<{ type: "text" | "inline"; content: string }> };

function renderFormattedText(content: string): React.ReactNode {
  if (!content.includes("*") && !content.includes("`")) {
    return content;
  }
  const parts = content.split(/(\*(?!\s)[^*]+?(?<!\s)\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.length >= 3 && part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.length >= 3 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function parseInlineBold(tokens: InlineToken[]): RenderedNode[] {
  const result: RenderedNode[] = [];
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];
    if (token.type === "bold_marker") {
      // Tìm dấu ** đóng tương ứng trong cùng một dòng
      let closeIdx = -1;
      for (let j = i + 1; j < tokens.length; j++) {
        if (tokens[j].type === "bold_marker") {
          closeIdx = j;
          break;
        }
      }

      if (closeIdx > i + 1) {
        const children = tokens
          .slice(i + 1, closeIdx)
          .filter((t): t is { type: "text" | "inline"; content: string } => t.type !== "bold_marker");
        result.push({ type: "bold", children });
        i = closeIdx + 1;
        continue;
      }

      // Không có cặp đóng hợp lệ -> giữ nguyên ký tự **
      result.push({ type: "text", content: "**" });
      i++;
      continue;
    }

    result.push(token);
    i++;
  }

  return result;
}

type TextOrTableChunk =
  | { type: "content"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "image"; alt: string; src: string };

const MARKDOWN_IMAGE_LINE = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
  const cells = parseTableRow(trimmed);
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function splitMarkdownBlocks(text: string): TextOrTableChunk[] {
  if (!text.includes("|") && !text.includes("![")) {
    return [{ type: "content", text }];
  }

  const lines = text.split("\n");
  const chunks: TextOrTableChunk[] = [];
  let buffer: string[] = [];

  const flushBuffer = () => {
    if (buffer.length > 0) {
      chunks.push({ type: "content", text: buffer.join("\n") });
      buffer = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const imgMatch = lines[i].match(MARKDOWN_IMAGE_LINE);
    if (imgMatch) {
      flushBuffer();
      chunks.push({ type: "image", alt: imgMatch[1].trim(), src: imgMatch[2].trim() });
      i++;
      continue;
    }

    if (
      i + 1 < lines.length &&
      lines[i].includes("|") &&
      isTableSeparator(lines[i + 1])
    ) {
      flushBuffer();
      const headers = parseTableRow(lines[i]);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      chunks.push({ type: "table", headers, rows });
      continue;
    }
    buffer.push(lines[i]);
    i++;
  }

  flushBuffer();
  return chunks;
}

function normalizeBareMathSegment(segment: string): Array<{ type: "text" | "inline"; content: string }> {
  // Nhanh chóng bỏ qua nếu không có ký tự _ hoặc ^
  if (!segment.includes("_") && !segment.includes("^")) {
    return [{ type: "text", content: segment }];
  }

  // Bảo vệ URL và inline code `...` trước khi tìm biểu thức toán trần (a_i, a_{i+1}, u_n, log_a, a^n, (-1)^n...)
  const protectedRegex = /(https?:\/\/[^\s"'<>)]+|`[^`]+`)/g;
  const bareMathRegex =
    /(?<![A-Za-z_\\])(?:lim_\{[^{}]+\}|log_(?:\{[^{}]+\}|[A-Za-z0-9])|(?:cf|[A-Za-z])_(?:\{[^{}]+\}|[A-Za-z0-9])(?:\^(?:\{[^{}]+\}|\([^()]+\)|[A-Za-z0-9+-])|[²³])?|(?:[A-Za-z]|[0-9]+|\([^()]+\))\^(?:\{[^{}]+\}|\([^()]+\)|[A-Za-z0-9+-]))(?![A-Za-z0-9_])/g;

  const out: Array<{ type: "text" | "inline"; content: string }> = [];
  const parts = segment.split(protectedRegex);

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    // Các phần tử lẻ là URL hoặc `code` đã được bảo vệ
    if (i % 2 === 1) {
      out.push({ type: "text", content: part });
      continue;
    }

    let last = 0;
    let m: RegExpExecArray | null;
    bareMathRegex.lastIndex = 0;
    while ((m = bareMathRegex.exec(part)) !== null) {
      if (m.index > last) {
        out.push({ type: "text", content: part.slice(last, m.index) });
      }
      let latex = m[0]
        .replace(/^lim_/, "\\lim_")
        .replace(/^log_/, "\\log_")
        .replace(/\^\(([^()]+)\)/g, "^{$1}")
        .replace(/²/g, "^2")
        .replace(/³/g, "^3")
        .replace(/→/g, "\\to ")
        .replace(/∞/g, "\\infty")
        .replace(/₀/g, "_0")
        .replace(/₁/g, "_1")
        .replace(/₂/g, "_2");
      out.push({ type: "inline", content: latex });
      last = bareMathRegex.lastIndex;
    }
    if (last < part.length) {
      out.push({ type: "text", content: part.slice(last) });
    }
  }

  return out;
}

function MathTextInline({ text }: { text: string }) {
  const blocks = useMemo<BlockToken[]>(() => {
    if (!text) return [];

    // Bước 1: Tách công thức toán ($...$ và $$...$$) trước để không ảnh hưởng ký tự * trong LaTeX
    const mathRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    const rawSegments: Array<{ type: "text" | "inline" | "display"; content: string }> = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = mathRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        rawSegments.push(...normalizeBareMathSegment(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      if (token.startsWith("$$") && token.endsWith("$$")) {
        rawSegments.push({
          type: "display",
          content: token.slice(2, -2).trim(),
        });
      } else {
        rawSegments.push({
          type: "inline",
          content: token.slice(1, -1).trim(),
        });
      }
      lastIndex = mathRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      rawSegments.push(...normalizeBareMathSegment(text.slice(lastIndex)));
    }

    // Bước 2: Gom thành từng dòng (inline_group) xen kẽ newline và display math,
    // tách dấu ** trong các đoạn text để có thể ghép cặp xuyên qua công thức inline ($...$)
    const parsedBlocks: BlockToken[] = [];
    let currentLine: InlineToken[] = [];

    const flushLine = () => {
      if (currentLine.length > 0) {
        parsedBlocks.push({ type: "inline_group", tokens: currentLine });
        currentLine = [];
      }
    };

    for (const seg of rawSegments) {
      if (seg.type === "display") {
        flushLine();
        parsedBlocks.push({ type: "display", content: seg.content });
        continue;
      }

      if (seg.type === "inline") {
        currentLine.push({ type: "inline", content: seg.content });
        continue;
      }

      const lines = seg.content.split("\n");
      lines.forEach((line, lineIdx) => {
        if (line.length > 0) {
          const parts = line.split("**");
          parts.forEach((part, pIdx) => {
            if (part.length > 0) {
              currentLine.push({ type: "text", content: part });
            }
            if (pIdx < parts.length - 1) {
              currentLine.push({ type: "bold_marker" });
            }
          });
        }
        if (lineIdx < lines.length - 1) {
          flushLine();
          parsedBlocks.push({ type: "newline" });
        }
      });
    }

    flushLine();
    return parsedBlocks;
  }, [text]);

  return (
    <>
      {blocks.map((block, bIdx) => {
        if (block.type === "display") {
          return (
            <span key={bIdx} className="my-2 block overflow-x-auto">
              <MathFormula latex={block.content} displayMode />
            </span>
          );
        }
        if (block.type === "newline") {
          return <br key={bIdx} />;
        }

        const nodes = parseInlineBold(block.tokens);
        return (
          <React.Fragment key={bIdx}>
            {nodes.map((node, nIdx) => {
              if (node.type === "inline") {
                return <MathFormula key={nIdx} latex={node.content} />;
              }
              if (node.type === "bold") {
                return (
                  <strong key={nIdx} className="font-semibold text-slate-900">
                    {node.children.map((child, cIdx) =>
                      child.type === "inline" ? (
                        <MathFormula key={cIdx} latex={child.content} />
                      ) : (
                        <React.Fragment key={cIdx}>
                          {renderFormattedText(child.content)}
                        </React.Fragment>
                      )
                    )}
                  </strong>
                );
              }
              return <React.Fragment key={nIdx}>{renderFormattedText(node.content)}</React.Fragment>;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
}

/**
 * Render đoạn văn bản tiếng Việt có chứa công thức KaTeX inline ($...$), display ($$...$$),
 * định dạng in đậm Markdown (**...**) kể cả khi có công thức bên trong, và bảng Markdown.
 */
export function MathText({ text, className = "" }: MathTextProps) {
  const chunks = useMemo(() => splitMarkdownBlocks(text ?? ""), [text]);

  if (chunks.length === 1 && chunks[0].type === "content") {
    return (
      <span className={className}>
        <MathTextInline text={chunks[0].text} />
      </span>
    );
  }

  return (
    <span className={className}>
      {chunks.map((chunk, idx) => {
        if (chunk.type === "content") {
          return (
            <React.Fragment key={idx}>
              <MathTextInline text={chunk.text} />
            </React.Fragment>
          );
        }
        if (chunk.type === "image") {
          return (
            <span key={idx} className="my-3 flex flex-col items-center">
              <img
                src={chunk.src}
                alt={chunk.alt || "Hình minh họa lời giải"}
                className="max-h-72 max-w-full rounded-xl border border-slate-200 bg-white p-2 shadow-2xs"
              />
              {chunk.alt && (
                <span className="mt-1 text-[11.5px] italic text-slate-500">{chunk.alt}</span>
              )}
            </span>
          );
        }
        return (
          <span key={idx} className="my-2.5 block overflow-x-auto">
            <table className="w-full border-collapse rounded-lg border border-slate-200 bg-white text-[13px]">
              <thead>
                <tr className="bg-[#eef3f9] text-[#123b6d]">
                  {chunk.headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="border border-slate-200 px-3 py-1.5 text-center font-semibold first:text-left"
                    >
                      <MathTextInline text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chunk.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="odd:bg-white even:bg-slate-50/50">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="border border-slate-200 px-3 py-1.5 text-center first:text-left first:font-medium"
                      >
                        <MathTextInline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </span>
        );
      })}
    </span>
  );
}
