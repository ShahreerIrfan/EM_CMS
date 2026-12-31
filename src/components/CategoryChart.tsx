"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { formatBDT } from "@/lib/currency";

export default function CategoryChart() {
  const { getExpensesByCategory, expenses } = useExpenses();
  const data = getExpensesByCategory();
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <PieChartIcon size={20} className="text-[#1a7a4c]" />
        <h3 className="text-base font-semibold text-gray-900">Expenses by Category</h3>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-[180px] h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-gray-900">
              {formatBDT(total, { compact: true })}
            </span>
            <span className="text-xs text-gray-500">Total</span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {data.map((item) => {
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-600 min-w-[130px]">{item.name}</span>
                <span className="text-sm font-medium text-gray-900">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
