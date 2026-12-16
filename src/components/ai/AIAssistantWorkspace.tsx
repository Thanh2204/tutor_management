"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Send,
  BookOpen,
  FileText,
  HelpCircle,
  AlertTriangle,
  CalendarCheck,
  MessageSquare,
  Plus,
  Copy,
  Check,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { cn, safeJsonParse } from "@/lib/utils";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ConversationItem {
  id: string;
  title: string;
  taskType: string;
  messages: string;
  updatedAt: string;
}

interface AIAssistantWorkspaceProps {
  initialConversations: ConversationItem[];
  lessons: Array<{ id: string; code: string; lessonNumber: string; title: string; chapterRoman: string }>;
  geminiConfigured: boolean;
}

const QUICK_TASKS = [
  {
    id: "LESSON_PLAN",
    label: "Soạn giáo án 90 phút",
    icon: FileText,
    sample: "Soạn giáo án dạy kèm 90 phút chuẩn SGK Toán 11 KNTT, gồm mục tiêu, ví dụ phân hóa và bài tập về nhà.",
  },
  {
    id: "SUMMARY",
    label: "Tổng hợp kiến thức & công thức",
    icon: BookOpen,
    sample: "Tổng hợp ngắn gọn lý thuyết trọng tâm, bảng công thức KaTeX và các mẹo giải nhanh cho bài này.",
  },
  {
    id: "EXERCISE",
    label: "Tạo bài tập phân hóa 4 mức",
    icon: HelpCircle,
    sample: "Đề xuất 8 câu hỏi phân hóa (3 NB, 3 TH, 1 VD, 1 VDC) kèm đáp án và lời giải từng bước.",
  },
  {
    id: "EXPLAIN",
    label: "Giải thích bài toán từng bước",
    icon: Sparkles,
    sample: "Giải thích từng bước cách giải phương trình sin(2x - π/3) = √3/2 và tìm nghiệm trên đoạn [0; 2π].",
  },
  {
    id: "ERROR_ANALYSIS",
    label: "Phân tích lỗi sai học sinh",
    icon: AlertTriangle,
    sample: "Học sinh hay quên đổi chiều khi giải bất phương trình log cơ số 1/2 và quên điều kiện xác định. Hãy phân tích và gợi ý bài tập sửa lỗi.",
  },
  {
    id: "STUDY_PLAN",
    label: "Đề xuất lộ trình ôn tập",
    icon: CalendarCheck,
    sample: "Lập kế hoạch ôn tập 2 tuần trước kỳ kiểm tra Giữa HK1 Toán 11 cho học sinh trình độ Khá.",
  },
];

export function AIAssistantWorkspace({
  initialConversations,
  lessons,
  geminiConfigured,
}: AIAssistantWorkspaceProps) {
  const [conversations, setConversations] = useState<ConversationItem[]>(initialConversations);
  const [activeConvId, setActiveConvId] = useState<string | null>(
    initialConversations[0]?.id ?? null
  );
  const [messages, setMessages] = useState<ChatMsg[]>(() =>
    initialConversations[0]
      ? safeJsonParse<ChatMsg[]>(initialConversations[0].messages, [])
      : []
  );

  const [taskType, setTaskType] = useState("LESSON_PLAN");
  const [lessonId, setLessonId] = useState(lessons[3]?.id ?? lessons[0]?.id ?? "");
  const [prompt, setPrompt] = useState("");
  const [sending, setSending] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const selectConversation = (conv: ConversationItem) => {
    setActiveConvId(conv.id);
    setTaskType(conv.taskType);
    setMessages(safeJsonParse<ChatMsg[]>(conv.messages, []));
  };

  const startNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
  };

  const handleSend = async (customPrompt?: string) => {
    const text = (customPrompt ?? prompt).trim();
    if (!text || sending) return;

    const optimistic: ChatMsg = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setPrompt("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          taskType,
          lessonId: lessonId || null,
          conversationId: activeConvId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.conversation) {
        const updatedConv: ConversationItem = data.conversation;
        setActiveConvId(updatedConv.id);
        setMessages(safeJsonParse<ChatMsg[]>(updatedConv.messages, []));
        setConversations((prev) => {
          const exists = prev.some((c) => c.id === updatedConv.id);
          return exists
            ? prev.map((c) => (c.id === updatedConv.id ? updatedConv : c))
            : [updatedConv, ...prev];
        });
      }
    } finally {
      setSending(false);
    }
  };

  const copyText = async (txt: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-slate-500">
            <Link href="/" className="hover:text-[#123b6d]">
              Tổng quan
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">AI Assistant</span>
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            AI Teaching Assistant — Toán 11 KNTT
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Trợ lý chuyên môn hỗ trợ gia sư soạn giáo án, sinh bài tập, giải thích từng bước và phân tích lỗi sai.
          </p>
        </div>

        <span
          className={cn(
            "inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-bold",
            geminiConfigured
              ? "bg-emerald-50 text-emerald-700"
              : "bg-sky-50 text-[#123b6d]"
          )}
        >
          <Sparkles className="h-4 w-4 text-[#38a3e8]" />
          <span>
            {geminiConfigured
              ? "Gemini API đã kết nối"
              : "Chế độ gợi ý thông minh (Thêm GEMINI_API_KEY để bật Gemini)"}
          </span>
        </span>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Presets + History */}
        <aside className="space-y-4 xl:col-span-4">
          <div className="tutor-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-bold text-[#123b6d]">Tác vụ hỗ trợ nhanh</p>
              <button
                type="button"
                onClick={startNewChat}
                className="inline-flex items-center gap-1 rounded-lg bg-[#eef3f9] px-2.5 py-1 text-[12px] font-semibold text-[#123b6d] hover:bg-sky-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Phiên mới</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {QUICK_TASKS.map((t) => {
                const Icon = t.icon;
                const active = taskType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTaskType(t.id);
                      setPrompt(t.sample);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition",
                      active
                        ? "bg-[#123b6d] text-white"
                        : "bg-[#f7f9fc] text-slate-700 hover:bg-[#eef3f9]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="tutor-card p-4">
            <p className="mb-2.5 text-[13px] font-bold text-[#123b6d]">
              Lịch sử hội thoại ({conversations.length})
            </p>
            {conversations.length === 0 ? (
              <p className="py-4 text-center text-[12.5px] text-slate-400">
                Chưa có phiên hội thoại nào được lưu.
              </p>
            ) : (
              <div className="max-h-64 space-y-1 overflow-y-auto">
                {conversations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectConversation(c)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] transition",
                      activeConvId === c.id
                        ? "bg-[#eef3f9] font-bold text-[#123b6d]"
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#38a3e8]" />
                    <span className="truncate">{c.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right: Chat Area */}
        <section className="tutor-card flex h-[72vh] flex-col overflow-hidden xl:col-span-8">
          {/* Context Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-[#f7f9fc] px-5 py-3">
            <span className="text-[12.5px] font-bold text-[#123b6d]">
              Ngữ cảnh bài học SGK Toán 11:
            </span>
            <select
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              className="max-w-md flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[13px] text-slate-700 outline-none focus:border-[#38a3e8]"
            >
              <option value="">— Toàn bộ chương trình Toán 11 KNTT —</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  Ch.{l.chapterRoman} · {l.lessonNumber}. {l.title}
                </option>
              ))}
            </select>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef3f9] text-[#123b6d]">
                  <Sparkles className="h-6 w-6 text-[#38a3e8]" />
                </div>
                <h2 className="mt-3 text-[17px] font-bold text-slate-900">
                  Trợ lý chuyên môn Toán 11 sẵn sàng hỗ trợ
                </h2>
                <p className="mt-1 max-w-md text-[13.5px] text-slate-500">
                  Chọn một tác vụ nhanh ở cột trái hoặc nhập câu hỏi bên dưới. Mọi công thức toán
                  đều hiển thị chuẩn KaTeX để gia sư duyệt và sử dụng ngay.
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex flex-col",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed",
                      msg.role === "user"
                        ? "bg-[#123b6d] text-white"
                        : "border border-slate-200/80 bg-[#f7f9fc] text-slate-800"
                    )}
                  >
                    <MathText text={msg.content} />
                    {msg.role === "assistant" && (
                      <div className="mt-2 flex justify-end border-t border-slate-200/60 pt-2">
                        <button
                          type="button"
                          onClick={() => copyText(msg.content, idx)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500 hover:text-[#123b6d]"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-600">Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Sao chép nội dung</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="inline-block rounded-2xl bg-[#eef3f9] px-4 py-2.5 text-[13px] font-medium text-[#123b6d]">
                Đang soạn phản hồi chuẩn Toán 11 KNTT...
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-end gap-2 border-t border-slate-100 bg-white p-4"
          >
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Nhập yêu cầu cho AI (VD: Soạn giáo án Bài 4 Phương trình lượng giác cơ bản...)"
              className="flex-1 resize-none rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#38a3e8] focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || !prompt.trim()}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#123b6d] px-4 text-[13.5px] font-semibold text-white hover:bg-[#0e2f58] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>Gửi</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
