"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { formatBDT } from "@/lib/currency";

const tabs = ["This Month", "Last Month", "Last 6 Months"];

export default function ExpenseTrendChart() {
  const [activeTab, setActiveTab] = useState("This Month");
  const { getMonthlyTrend } = useExpenses();
  const data = getMonthlyTrend();

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-2">
          <TrendingUp size={20} className="text-[#1a7a4c]" />
          <div>
            <h3 className="text-base font-semibold text-gray-900">Expense Trend</h3>
            <p className="text-xs text-gray-500">Monthly expense overview</p>
          </div>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === tab
                  ? "bg-[#1a7a4c] text-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1a7a4c" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#1a7a4c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatBDT(v, { compact: true })}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1f2937",
                border: "none",
                borderRadius: "8px",
                color: "white",
                fontSize: "13px",
                padding: "8px 12px",
              }}
              formatter={(value) => [formatBDT(Number(value)), ""]}
              labelStyle={{ color: "#9ca3af", fontSize: "11px" }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#1a7a4c"
              strokeWidth={2.5}
              fill="url(#colorAmount)"
              dot={{ r: 0 }}
              activeDot={{ r: 5, fill: "#1a7a4c", stroke: "white", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
