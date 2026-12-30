"use client";

import { Receipt, CheckCircle2, Clock, XCircle, TrendingUp, TrendingDown } from "lucide-react";

const stats = [
  {
    title: "Total Expenses",
    amount: "$24,680.00",
    change: 12.5,
    direction: "up" as const,
    period: "vs. last month",
    icon: <Receipt size={22} />,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Approved",
    amount: "$20,340.00",
    change: 9.8,
    direction: "up" as const,
    period: "vs. last month",
    icon: <CheckCircle2 size={22} />,
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
  },
  {
    title: "Pending Approval",
    amount: "$3,120.00",
    change: 18.4,
    direction: "up" as const,
    period: "vs. last month",
    icon: <Clock size={22} />,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    title: "Rejected",
    amount: "$1,220.00",
    change: 6.3,
    direction: "down" as const,
    period: "vs. last month",
    icon: <XCircle size={22} />,
    iconBg: "bg-red-50",
    iconColor: "text-red-600",
  },
];

export default function StatCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.amount}</p>
            </div>
            <div className={`${stat.iconBg} ${stat.iconColor} p-2.5 rounded-xl`}>
              {stat.icon}
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-3">
            {stat.direction === "up" ? (
              <TrendingUp size={14} className="text-green-500" />
            ) : (
              <TrendingDown size={14} className="text-red-500" />
            )}
            <span
              className={`text-sm font-medium ${
                stat.direction === "up" ? "text-green-500" : "text-red-500"
              }`}
            >
              {stat.direction === "up" ? "+" : "-"} {stat.change}%
            </span>
            <span className="text-sm text-gray-400 ml-1">{stat.period}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
