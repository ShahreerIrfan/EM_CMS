"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  Receipt,
  Eye,
  PlusCircle,
  List,
  CheckSquare,
  Tag,
  ShoppingCart,
  Store,
  FolderKanban,
  Users,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronRight,
  Package,
} from "lucide-react";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: number;
  children?: { label: string; href: string; badge?: number }[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", icon: <LayoutDashboard size={20} />, href: "/" },
  {
    label: "Expenses",
    icon: <Receipt size={20} />,
    children: [
      { label: "Overview", href: "/expenses" },
      { label: "Add Expense", href: "/expenses/add" },
      { label: "Expense List", href: "/expenses/list" },
      { label: "Approvals", href: "/expenses/approvals", badge: 3 },
      { label: "Categories", href: "/expenses/categories" },
    ],
  },
  {
    label: "Purchases",
    icon: <ShoppingCart size={20} />,
    children: [
      { label: "Orders", href: "/purchases/orders" },
      { label: "Invoices", href: "/purchases/invoices" },
    ],
  },
  { label: "Vendors", icon: <Store size={20} />, href: "/vendors" },
  { label: "Projects", icon: <FolderKanban size={20} />, href: "/projects" },
  { label: "Employees", icon: <Users size={20} />, href: "/employees" },
  {
    label: "Reports",
    icon: <BarChart3 size={20} />,
    children: [
      { label: "Financial", href: "/reports/financial" },
      { label: "Analytics", href: "/reports/analytics" },
    ],
  },
  { label: "Settings", icon: <Settings size={20} />, href: "/settings" },
];

export default function Sidebar() {
  const [expanded, setExpanded] = useState<string | null>("Expenses");
  const [active, setActive] = useState("/expenses");

  return (
    <aside className="w-[250px] min-h-screen bg-[#0f1f17] text-white flex flex-col fixed left-0 top-0 bottom-0 z-50">
      <div className="p-5 flex items-center gap-3 border-b border-white/10">
        <div className="w-9 h-9 bg-[#1a7a4c] rounded-lg flex items-center justify-center">
          <Package size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight">EezzyCorp</h1>
          <p className="text-[11px] text-gray-400">Company Management System</p>
        </div>
      </div>

      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map((item) => (
          <div key={item.label}>
            <button
              onClick={() => {
                if (item.children) {
                  setExpanded(expanded === item.label ? null : item.label);
                } else {
                  setActive(item.href || "");
                }
              }}
              className={`w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-colors hover:bg-white/5 ${
                (item.href === active || expanded === item.label)
                  ? "bg-[#1a7a4c] text-white"
                  : "text-gray-300"
              }`}
            >
              {item.icon}
              <span className="flex-1 text-left">{item.label}</span>
              {item.children && (
                expanded === item.label ? <ChevronDown size={16} /> : <ChevronRight size={16} />
              )}
            </button>

            {item.children && expanded === item.label && (
              <div className="bg-black/20">
                {item.children.map((child) => (
                  <button
                    key={child.label}
                    onClick={() => setActive(child.href)}
                    className={`w-full flex items-center gap-2 pl-14 pr-5 py-2 text-sm transition-colors hover:bg-white/5 ${
                      active === child.href ? "text-white" : "text-gray-400"
                    }`}
                  >
                    {active === child.href && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1a7a4c] mr-1" />
                    )}
                    <span className="flex-1 text-left">{child.label}</span>
                    {child.badge && (
                      <span className="bg-[#1a7a4c] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {child.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="bg-[#1a3327] rounded-lg p-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-[#1a7a4c] rounded flex items-center justify-center text-xs">
            <Package size={16} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Business Plan</p>
            <p className="text-[11px] text-gray-400">Active till Dec 31, 2027</p>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </div>
      </div>
    </aside>
  );
}
