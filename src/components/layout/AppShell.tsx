"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { QuickSearchModal } from "./QuickSearchModal";

interface ShellContextValue {
  openSearch: () => void;
}

const ShellContext = createContext<ShellContextValue>({
  openSearch: () => {},
});

export function useAppShell() {
  return useContext(ShellContext);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isPrintPage = pathname.includes("/in/");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (isPrintPage) {
    return <>{children}</>;
  }

  return (
    <ShellContext.Provider value={{ openSearch: () => setSearchOpen(true) }}>
      <div className="flex min-h-screen bg-[#f7f9fc]">
        <Sidebar
          schoolYear="2025–2026"
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile topbar */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
                aria-label="Mở menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="font-bold text-[#123b6d]">Math Tutor 11</span>
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-600"
            >
              <Search className="h-4 w-4" />
              <span>Tìm nhanh</span>
            </button>
          </header>

          <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-7 sm:px-8">
            {children}
          </main>
        </div>

        <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </ShellContext.Provider>
  );
}
