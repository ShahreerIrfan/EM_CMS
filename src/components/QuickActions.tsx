"use client";

import Link from "next/link";
import { Zap, PlusCircle, FileText, Tag, BarChart3, ChevronRight } from "lucide-react";

const actions = [
  { label: "Add New Expense", icon: <PlusCircle size={18} />, href: "/expenses/add" },
  { label: "Record Reimbursement", icon: <FileText size={18} />, href: "/expenses/list" },
  { label: "Manage Categories", icon: <Tag size={18} />, href: "/expenses/categories" },
  { label: "View Reports", icon: <BarChart3 size={18} />, href: "/expenses/list" },
];

export default function QuickActions() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={20} className="text-[#1a7a4c]" />
        <h3 className="text-base font-semibold text-gray-900">Quick Actions</h3>
      </div>

      <div className="flex flex-col gap-2">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-[#1a7a4c]/30 hover:bg-[#1a7a4c]/5 transition-all group"
          >
            <span className="text-gray-500 group-hover:text-[#1a7a4c] transition-colors">
              {action.icon}
            </span>
            <span className="flex-1 text-sm text-gray-700 text-left group-hover:text-[#1a7a4c] transition-colors">
              {action.label}
            </span>
            <ChevronRight size={16} className="text-gray-300 group-hover:text-[#1a7a4c] transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
