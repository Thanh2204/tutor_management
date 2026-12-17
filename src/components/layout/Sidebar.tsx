"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Layers,
  BookOpen,
  FolderKanban,
  ListChecks,
  FileSpreadsheet,
  Users,
  CalendarDays,
  Compass,
  Sparkles,
  Archive,
  Settings,
  GraduationCap,
  NotebookPen,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "main" | "manage" | "tools";
}

export const SIDEBAR_ITEMS: NavItem[] = [
  { label: "Tổng quan", href: "/", icon: LayoutGrid, group: "main" },
  { label: "Chương trình Toán 11", href: "/chuong-trinh", icon: Layers, group: "main" },
  { label: "Kho kiến thức & bài giảng", href: "/kho-kien-thuc", icon: BookOpen, group: "main" },
  { label: "Ngân hàng bài tập", href: "/ngan-hang-bai-tap", icon: FolderKanban, group: "main" },
  { label: "Luyện tập tổng hợp", href: "/luyen-tap", icon: ListChecks, group: "main" },
  { label: "Ôn tập theo Học kỳ", href: "/on-tap-hoc-ky", icon: GraduationCap, group: "main" },
  { label: "Ôn tập & tạo đề thi", href: "/de-thi", icon: FileSpreadsheet, group: "main" },
  { label: "Quản lý học sinh", href: "/hoc-sinh", icon: Users, group: "manage" },
  { label: "Note & Phiếu ghi nhớ", href: "/ghi-chu-buoi-hoc", icon: NotebookPen, group: "manage" },
  { label: "Lịch dạy & kế hoạch", href: "/lich-day", icon: CalendarDays, group: "manage" },
  { label: "Công cụ giảng dạy", href: "/cong-cu", icon: Compass, group: "tools" },
  { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles, group: "tools" },
  { label: "Kho tài liệu cá nhân", href: "/tai-lieu", icon: Archive, group: "tools" },
  { label: "Cài đặt", href: "/cai-dat", icon: Settings, group: "tools" },
];

interface SidebarProps {
  schoolYear?: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({
  schoolYear = "2025–2026",
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onCloseMobile}
        className={cn(
          "flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[14px] transition-colors",
          active
            ? "bg-white/15 font-semibold text-white shadow-sm"
            : "font-normal text-white/85 hover:bg-white/10 hover:text-white"
        )}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  const content = (
    <aside className="flex h-full w-[264px] flex-col bg-[#123b6d] p-4 text-white select-none">
      {/* Brand header — khớp thiết kế Figma */}
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3" onClick={onCloseMobile}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#38a3e8] text-[22px] font-bold text-white shadow-sm">
            Σ
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[16px] font-bold tracking-tight text-white">
              Math Tutor
            </span>
            <span className="text-[12px] text-white/70">Workspace • Toán 11</span>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation — Đầy đủ 12 mục theo Mục 12 */}
      <nav className="sidebar-scroll flex-1 space-y-1 overflow-y-auto pr-1">
        {SIDEBAR_ITEMS.filter((i) => i.group === "main").map(renderLink)}

        <div className="my-2.5 border-t border-white/10 pt-2.5">
          {SIDEBAR_ITEMS.filter((i) => i.group === "manage").map(renderLink)}
        </div>

        <div className="my-2.5 border-t border-white/10 pt-2.5">
          {SIDEBAR_ITEMS.filter((i) => i.group === "tools").map(renderLink)}
        </div>
      </nav>

      {/* Footer Info Card — khớp Figma */}
      <div className="mt-4 rounded-[14px] bg-white/10 p-4">
        <p className="text-[12px] font-medium text-white/75">Năm học {schoolYear}</p>
        <p className="mt-1 text-[13px] font-semibold text-white">
          SGK Kết nối tri thức
        </p>
        <p className="mt-0.5 text-[11px] text-white/65">
          Không gian giảng dạy cá nhân
        </p>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0">
        {content}
      </div>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
