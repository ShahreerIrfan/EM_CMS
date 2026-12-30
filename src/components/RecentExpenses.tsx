"use client";

import { Receipt, MoreHorizontal, ArrowRight, Building2, Megaphone, Plane } from "lucide-react";

const categoryIcons: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  "Office & Rent": { icon: <Building2 size={14} />, color: "text-green-700", bg: "bg-green-50" },
  Marketing: { icon: <Megaphone size={14} />, color: "text-amber-700", bg: "bg-amber-50" },
  Travel: { icon: <Plane size={14} />, color: "text-purple-700", bg: "bg-purple-50" },
};

const expenses = [
  {
    date: "Dec 29, 2026",
    title: "Office Stationery",
    category: "Office & Rent",
    amount: "$125.00",
    status: "Approved",
  },
  {
    date: "Dec 28, 2026",
    title: "Client Meeting (Lunch)",
    category: "Marketing",
    amount: "$320.00",
    status: "Pending",
  },
  {
    date: "Dec 27, 2026",
    title: "Team Travel \u2013 Dhaka",
    category: "Travel",
    amount: "$1,200.00",
    status: "Approved",
  },
  {
    date: "Dec 26, 2026",
    title: "Internet Bill",
    category: "Office & Rent",
    amount: "$85.00",
    status: "Approved",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === "Approved"
      ? "bg-green-50 text-green-700"
      : status === "Pending"
      ? "bg-amber-50 text-amber-700"
      : "bg-red-50 text-red-700";

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${styles}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === "Approved" ? "bg-green-500" : status === "Pending" ? "bg-amber-500" : "bg-red-500"
      }`} />
      {status}
    </span>
  );
}

export default function RecentExpenses() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Receipt size={20} className="text-[#1a7a4c]" />
          <h3 className="text-base font-semibold text-gray-900">Recent Expenses</h3>
        </div>
        <button className="flex items-center gap-1 text-sm text-[#1a7a4c] font-medium hover:underline">
          View All <ArrowRight size={14} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">
                Date
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">
                Expense Title
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">
                Category
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">
                Amount
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">
                Status
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense, i) => {
              const cat = categoryIcons[expense.category] || categoryIcons["Office & Rent"];
              return (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3.5 pr-4 text-sm text-gray-600">{expense.date}</td>
                  <td className="py-3.5 pr-4 text-sm font-medium text-gray-900">{expense.title}</td>
                  <td className="py-3.5 pr-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${cat.bg} ${cat.color}`}>
                      {cat.icon} {expense.category}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-sm font-semibold text-gray-900">{expense.amount}</td>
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
