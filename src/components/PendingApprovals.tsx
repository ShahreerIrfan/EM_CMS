"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { formatBDT } from "@/lib/currency";
import { getCategoryIcon } from "@/lib/categoryIcons";

export default function PendingApprovals() {
  const { expenses, categories } = useExpenses();

  const pending = useMemo(
    () => expenses.filter((e) => e.status === "Pending").sort((a, b) => b.date.localeCompare(a.date)),
    [expenses]
  );

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={20} className="text-[#1a7a4c]" />
        <h3 className="text-base font-semibold text-gray-900">Pending Approvals</h3>
        {pending.length > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {pending.length}
          </span>
        )}
      </div>

      {pending.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">No pending approvals</p>
      ) : (
        <div className="flex flex-col gap-3">
          {pending.slice(0, 4).map((item) => {
            const cat = categories.find((c) => c.name === item.category);
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-[#1a7a4c]/20 hover:bg-gray-50/50 transition-all cursor-pointer"
              >
                <div
                  className="p-2.5 rounded-xl flex-shrink-0"
                  style={{ backgroundColor: `${cat?.color || "#6b7280"}15`, color: cat?.color || "#6b7280" }}
                >
                  {getCategoryIcon(cat?.icon, 18)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                    <p className="text-sm font-bold text-gray-900">
                      {formatBDT(item.amount)}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    By {item.submittedBy} &bull;{" "}
                    {new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Link
        href="/expenses/approvals"
        className="flex items-center justify-center gap-1 w-full mt-4 text-sm text-[#1a7a4c] font-medium hover:underline"
      >
        View All Approvals <ArrowRight size={14} />
      </Link>
    </div>
  );
}
