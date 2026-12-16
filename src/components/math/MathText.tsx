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

/**
 * Render đoạn văn bản tiếng Việt có chứa công thức KaTeX inline ($...$) và display ($$...$$).
 */
export function MathText({ text, className = "" }: MathTextProps) {
  const parts = useMemo(() => {
    if (!text) return [];
    const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    const segments: Array<{ type: "text" | "inline" | "display"; content: string }> = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({
          type: "text",
          content: text.slice(lastIndex, match.index),
        });
      }
      const token = match[0];
      if (token.startsWith("$$") && token.endsWith("$$")) {
        segments.push({
          type: "display",
          content: token.slice(2, -2).trim(),
        });
      } else {
        segments.push({
          type: "inline",
          content: token.slice(1, -1).trim(),
        });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      segments.push({
        type: "text",
        content: text.slice(lastIndex),
      });
    }
    return segments;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.type === "display") {
          return (
            <span key={idx} className="my-2 block overflow-x-auto">
              <MathFormula latex={part.content} displayMode />
            </span>
          );
        }
        if (part.type === "inline") {
          return <MathFormula key={idx} latex={part.content} />;
        }
        return (
          <React.Fragment key={idx}>
            {part.content.split("\n").map((line, lineIdx, arr) => (
              <React.Fragment key={lineIdx}>
                {line.split(/(\*\*[^*]+\*\*)/g).map((chunk, cIdx) =>
                  chunk.startsWith("**") && chunk.endsWith("**") ? (
                    <strong key={cIdx} className="font-semibold text-slate-900">
                      {chunk.slice(2, -2)}
                    </strong>
                  ) : (
                    <React.Fragment key={cIdx}>{chunk}</React.Fragment>
                  )
                )}
                {lineIdx < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}
    </span>
  );
}
