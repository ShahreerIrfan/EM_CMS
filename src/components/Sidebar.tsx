"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  Users,
  Settings,
  ChevronDown,
  ChevronRight,
  Package,
} from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useSession } from "@/context/SessionContext";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: number | "dynamic";
  children?: { label: string; href: string; badge?: number | "dynamic" }[];
}

const adminNavItems: NavItem[] = [
  { label: "Dashboard", icon: <LayoutDashboard size={20} />, href: "/" },
  {
    label: "Expenses",
    icon: <Receipt size={20} />,
    children: [
      { label: "Overview", href: "/expenses" },
      { label: "Add Expense", href: "/expenses/add" },
      { label: "Expense List", href: "/expenses/list" },
      { label: "Approvals", href: "/expenses/approvals", badge: "dynamic" },
      { label: "Categories", href: "/expenses/categories" },
    ],
  },
  { label: "Employees", icon: <Users size={20} />, href: "/employees" },
  { label: "Settings", icon: <Settings size={20} />, href: "/settings" },
];

const employeeNavItems: NavItem[] = [
  {
    label: "Expenses",
    icon: <Receipt size={20} />,
    children: [
      { label: "Add Expense", href: "/expenses/add" },
      { label: "My Expense List", href: "/expenses/mine" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { expenses } = useExpenses();
  const session = useSession();
  const navItems = session.role === "employee" ? employeeNavItems : adminNavItems;

  const pendingCount = useMemo(
    () => expenses.filter((e) => e.status === "Pending").length,
    [expenses]
  );

  const activeParent = navItems.find(
    (item) =>
      item.children?.some((child) => pathname === child.href) ||
      (item.href && pathname === item.href)
  );
  const [expanded, setExpanded] = useState<string | null>(
    activeParent?.children ? activeParent.label : "Expenses"
  );

  function isActive(href: string) {
    return pathname === href;
  }

  function isParentActive(item: NavItem) {
    if (item.href) return isActive(item.href);
    return item.children?.some((c) => isActive(c.href)) || expanded === item.label;
  }

  function resolveBadge(badge?: number | "dynamic"): number | undefined {
    if (badge === "dynamic") return pendingCount || undefined;
    return badge ?? undefined;
  }

  return (
    <aside className="w-[250px] min-h-screen bg-[#0f1f17] text-white flex flex-col fixed left-0 top-0 bottom-0 z-50">
      <Link href="/" className="p-5 flex items-center gap-3 border-b border-white/10 hover:bg-white/5 transition-colors">
        <div className="w-9 h-9 bg-[#1a7a4c] rounded-lg flex items-center justify-center">
          <Package size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight">EezzyCorp</h1>
          <p className="text-[11px] text-gray-400">Company Management System</p>
        </div>
      </Link>

      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map((item) => (
          <div key={item.label}>
            {item.children ? (
              <button
                onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                className={`w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-colors hover:bg-white/5 ${
                  isParentActive(item) ? "bg-[#1a7a4c] text-white" : "text-gray-300"
                }`}
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                {expanded === item.label ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            ) : (
              <Link
                href={item.href!}
                className={`w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-colors hover:bg-white/5 ${
                  isActive(item.href!) ? "bg-[#1a7a4c] text-white" : "text-gray-300"
                }`}
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
              </Link>
            )}

            {item.children && expanded === item.label && (
              <div className="bg-black/20">
                {item.children.map((child) => {
                  const badge = resolveBadge(child.badge);
                  return (
                    <Link
                      key={child.label}
                      href={child.href}
                      className={`w-full flex items-center gap-2 pl-14 pr-5 py-2 text-sm transition-colors hover:bg-white/5 ${
                        isActive(child.href) ? "text-white" : "text-gray-400"
                      }`}
                    >
                      {isActive(child.href) && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1a7a4c] mr-1" />
                      )}
                      <span className="flex-1 text-left">{child.label}</span>
                      {badge !== undefined && badge > 0 && (
                        <span className="bg-[#1a7a4c] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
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
