"use client";

import { Plus, Calendar, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import StatCards from "@/components/StatCards";
import ExpenseTrendChart from "@/components/ExpenseTrendChart";
import CategoryChart from "@/components/CategoryChart";
import QuickActions from "@/components/QuickActions";
import RecentExpenses from "@/components/RecentExpenses";
import PendingApprovals from "@/components/PendingApprovals";

export default function ExpenseOverview() {
  const router = useRouter();

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expense Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track, manage and analyze all company expenses in one place.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors text-sm">
            <Calendar size={16} className="text-gray-500" />
            <span className="text-gray-700">Dec 1, 2026 – Dec 29, 2026</span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
          <button
            onClick={() => router.push("/expenses/add")}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] text-white rounded-lg transition-colors text-sm font-medium shadow-sm"
          >
            <Plus size={16} />
            Add Expense
          </button>
        </div>
      </div>

      <StatCards />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5">
        <div className="xl:col-span-5">
          <ExpenseTrendChart />
        </div>
        <div className="xl:col-span-4">
          <CategoryChart />
        </div>
        <div className="xl:col-span-3">
          <QuickActions />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5">
        <div className="xl:col-span-8">
          <RecentExpenses />
        </div>
        <div className="xl:col-span-4">
          <PendingApprovals />
        </div>
      </div>
    </div>
  );
}
