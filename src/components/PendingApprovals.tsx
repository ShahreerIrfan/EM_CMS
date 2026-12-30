"use client";

import { Clock, ArrowRight, FileText, Plane, Megaphone } from "lucide-react";

const approvals = [
  {
    title: "Office Supplies",
    amount: "$420.00",
    by: "Rahim Uddin",
    date: "Dec 29, 2026",
    icon: <FileText size={18} />,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Business Travel",
    amount: "$1,850.00",
    by: "Sumi Akter",
    date: "Dec 28, 2026",
    icon: <Plane size={18} />,
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
  },
  {
    title: "Marketing Campaign",
    amount: "$850.00",
    by: "Tanvir Hasan",
    date: "Dec 27, 2026",
    icon: <Megaphone size={18} />,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
];

export default function PendingApprovals() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={20} className="text-[#1a7a4c]" />
        <h3 className="text-base font-semibold text-gray-900">Pending Approvals</h3>
        <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          3
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {approvals.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-[#1a7a4c]/20 hover:bg-gray-50/50 transition-all cursor-pointer"
          >
            <div className={`${item.iconBg} ${item.iconColor} p-2.5 rounded-xl flex-shrink-0`}>
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                <p className="text-sm font-bold text-gray-900">{item.amount}</p>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                By {item.by} &bull; {item.date}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button className="flex items-center justify-center gap-1 w-full mt-4 text-sm text-[#1a7a4c] font-medium hover:underline">
        View All Approvals <ArrowRight size={14} />
      </button>
    </div>
  );
}
