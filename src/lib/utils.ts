import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatVietnameseDate(date: Date = new Date()): string {
  const days = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];
  const dayName = days[date.getDay()];
  const day = date.getDate();
  const month = date.getMonth() + 1;
  return `${dayName}, ${day} tháng ${month}`;
}

export const LESSON_STATUS_LABELS: Record<string, { label: string; badgeClass: string }> = {
  READY: {
    label: "Đã hoàn thiện",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  DRAFT: {
    label: "Đang soạn",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  NOT_STARTED: {
    label: "Chưa soạn",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export const LESSON_KIND_LABELS: Record<string, { label: string; badgeClass: string }> = {
  OFFICIAL: {
    label: "SGK Chính thức",
    badgeClass: "bg-blue-50 text-[#123b6d] border-blue-200",
  },
  CHAPTER_REVIEW: {
    label: "Ôn tập chương",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  EXPERIENCE: {
    label: "Thực hành trải nghiệm",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  SUPPLEMENTARY: {
    label: "Chuyên đề bổ trợ",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
};
