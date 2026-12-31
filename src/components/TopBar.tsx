"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Bell, HelpCircle, Building2, ChevronDown, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { useSession } from "@/context/SessionContext";

export default function TopBar() {
  const session = useSession();
  const displayName = session.role === "employee" ? session.name : session.email;
  const roleLabel = session.role === "employee" ? "Employee" : "Admin";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const initials = displayName ? displayName.slice(0, 2).toUpperCase() : "AD";

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          <Building2 size={18} className="text-gray-500" />
          <span className="text-sm font-medium">ACME Solutions Ltd.</span>
          <ChevronDown size={16} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 max-w-xl mx-8">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search expenses, vendors, projects..."
            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
            /
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Bell size={20} className="text-gray-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <HelpCircle size={20} className="text-gray-500" />
        </button>
        <div className="w-px h-8 bg-gray-200 mx-1" />
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-3 hover:bg-gray-50 rounded-lg p-1.5 pr-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-[#1a7a4c] flex items-center justify-center text-white text-sm font-semibold">
              {initials}
            </div>
            <div className="text-left">
              <p className="text-sm font-medium leading-tight max-w-[160px] truncate">{displayName}</p>
              <p className="text-xs text-gray-500">{roleLabel}</p>
            </div>
            <ChevronDown size={16} className={`text-gray-400 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900 truncate">{displayName}</p>
                <p className="text-xs text-gray-500">{roleLabel} · Signed in</p>
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
