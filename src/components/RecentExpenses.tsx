"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Receipt, MoreHorizontal, ArrowRight } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { formatBDT } from "@/lib/currency";
import { getCategoryIcon } from "@/lib/categoryIcons";

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === "Approved"
      ? "bg-green-50 text-green-700"
      : status === "Pending"
      ? "bg-amber-50 text-amber-700"
      : "bg-red-50 text-red-700";
  const dot =
    status === "Approved" ? "bg-green-500" : status === "Pending" ? "bg-amber-500" : "bg-red-500";

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${styles}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

export default function RecentExpenses() {
  const { expenses, categories } = useExpenses();

  const recent = useMemo(
    () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [expenses]
  );

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Receipt size={20} className="text-[#1a7a4c]" />
          <h3 className="text-base font-semibold text-gray-900">Recent Expenses</h3>
        </div>
        <Link href="/expenses/list" className="flex items-center gap-1 text-sm text-[#1a7a4c] font-medium hover:underline">
          View All <ArrowRight size={14} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Date</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Expense Title</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Category</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Amount</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((expense) => {
              const cat = categories.find((c) => c.name === expense.category);
              return (
                <tr key={expense.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3.5 pr-4 text-sm text-gray-600">
                    {new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="py-3.5 pr-4 text-sm font-medium text-gray-900">{expense.title}</td>
                  <td className="py-3.5 pr-4">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                      style={{ backgroundColor: `${cat?.color || "#6b7280"}15`, color: cat?.color || "#6b7280" }}
                    >
                      {getCategoryIcon(cat?.icon, 14)} {expense.category}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-sm font-semibold text-gray-900">
                    {formatBDT(expense.amount)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={expense.status} />
                  </td>
                  <td className="py-3.5">
                    <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreHorizontal size={16} className="text-gray-400" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
