"use client";

import { Search, Bell, HelpCircle, Building2, ChevronDown } from "lucide-react";

export default function TopBar() {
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
        <button className="flex items-center gap-3 hover:bg-gray-50 rounded-lg p-1.5 pr-3 transition-colors">
          <div className="w-9 h-9 rounded-full bg-[#1a7a4c] flex items-center justify-center text-white text-sm font-semibold">
            IH
          </div>
          <div className="text-left">
            <p className="text-sm font-medium leading-tight">Irfan Hossain</p>
            <p className="text-xs text-gray-500">Admin</p>
          </div>
        </button>
      </div>
    </header>
  );
}
