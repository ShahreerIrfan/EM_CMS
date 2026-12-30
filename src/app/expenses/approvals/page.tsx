"use client";

import { useState, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  Building2,
  Megaphone,
  Plane,
  Zap,
  Monitor,
  UtensilsCrossed,
  Package,
  Users,
} from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";
import type { Expense, ExpenseStatus } from "@/types/expense";

const categoryIconMap: Record<string, React.ReactNode> = {
  "Office & Rent": <Building2 size={14} />,
  "Salaries & Benefits": <Users size={14} />,
  Marketing: <Megaphone size={14} />,
  Travel: <Plane size={14} />,
  Utilities: <Zap size={14} />,
  "Software & Tools": <Monitor size={14} />,
  "Meals & Entertainment": <UtensilsCrossed size={14} />,
  Miscellaneous: <Package size={14} />,
};

type TabStatus = "Pending" | "Approved" | "Rejected" | "All";

export default function ApprovalsPage() {
  const { expenses, categories, approveExpense, rejectExpense } = useExpenses();
  const { showToast } = useToast();

  const [tab, setTab] = useState<TabStatus>("Pending");
  const [search, setSearch] = useState("");
  const [viewExpense, setViewExpense] = useState<Expense | null>(null);
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const counts = useMemo(() => ({
    Pending: expenses.filter((e) => e.status === "Pending").length,
    Approved: expenses.filter((e) => e.status === "Approved").length,
    Rejected: expenses.filter((e) => e.status === "Rejected").length,
    All: expenses.length,
  }), [expenses]);

  const filtered = useMemo(() => {
    let result = tab === "All" ? [...expenses] : expenses.filter((e) => e.status === tab);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) => e.title.toLowerCase().includes(q) || e.submittedBy.toLowerCase().includes(q)
      );
    }
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, tab, search]);

  function handleApprove(id: string) {
    approveExpense(id);
    showToast("Expense approved successfully!");
  }

  function handleReject() {
    if (rejectModal && rejectReason.trim()) {
      rejectExpense(rejectModal, rejectReason);
      showToast("Expense rejected", "error");
      setRejectModal(null);
      setRejectReason("");
    }
  }

  const tabs: { label: string; value: TabStatus; icon: React.ReactNode; color: string }[] = [
    { label: "Pending", value: "Pending", icon: <Clock size={16} />, color: "text-amber-600" },
    { label: "Approved", value: "Approved", icon: <CheckCircle2 size={16} />, color: "text-green-600" },
    { label: "Rejected", value: "Rejected", icon: <XCircle size={16} />, color: "text-red-600" },
    { label: "All", value: "All", icon: <Filter size={16} />, color: "text-gray-600" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Expense Approvals</h1>
        <p className="text-sm text-gray-500 mt-1">Review and approve or reject submitted expenses.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
          <div className="flex items-center gap-2 text-amber-700 mb-1">
            <Clock size={18} />
            <span className="text-sm font-medium">Pending Review</span>
          </div>
          <p className="text-2xl font-bold text-amber-800">{counts.Pending}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <div className="flex items-center gap-2 text-green-700 mb-1">
            <CheckCircle2 size={18} />
            <span className="text-sm font-medium">Approved</span>
          </div>
          <p className="text-2xl font-bold text-green-800">{counts.Approved}</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
          <div className="flex items-center gap-2 text-red-700 mb-1">
            <XCircle size={18} />
            <span className="text-sm font-medium">Rejected</span>
          </div>
          <p className="text-2xl font-bold text-red-800">{counts.Rejected}</p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex items-center justify-between px-5 pt-4 pb-0">
          <div className="flex gap-1">
            {tabs.map((t) => (
              <button
                key={t.value}
                onClick={() => { setTab(t.value); setSearch(""); }}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors border-b-2 ${
                  tab === t.value
                    ? `${t.color} border-current bg-gray-50/50`
                    : "text-gray-500 border-transparent hover:text-gray-700"
                }`}
              >
                {t.icon} {t.label}
                <span className={`text-xs rounded-full px-1.5 py-0.5 ${
                  tab === t.value ? "bg-gray-200" : "bg-gray-100"
                }`}>
                  {counts[t.value]}
                </span>
              </button>
            ))}
          </div>
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20"
            />
          </div>
        </div>

        <div className="border-t border-gray-100">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              No {tab === "All" ? "" : tab.toLowerCase()} expenses found.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map((expense) => {
                const cat = categories.find((c) => c.name === expense.category);
                const icon = categoryIconMap[expense.category] || <Package size={14} />;
                return (
                  <div key={expense.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${cat?.color}15`, color: cat?.color }}
                    >
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{expense.title}</p>
                      <p className="text-xs text-gray-500">
                        {expense.submittedBy} &bull;{" "}
                        {new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                    <div className="text-right mr-4">
                      <p className="text-sm font-bold text-gray-900">
                        ${expense.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-gray-500">{expense.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setViewExpense(expense)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={16} className="text-gray-400" />
                      </button>
                      {expense.status === "Pending" && (
                        <>
                          <button
                            onClick={() => handleApprove(expense.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors"
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button
                            onClick={() => setRejectModal(expense.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors"
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </>
                      )}
                      {expense.status === "Approved" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                          <CheckCircle2 size={12} /> Approved
                        </span>
                      )}
                      {expense.status === "Rejected" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700">
                          <XCircle size={12} /> Rejected
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* View Modal */}
      <Modal open={!!viewExpense} onClose={() => setViewExpense(null)} title="Expense Details">
        {viewExpense && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-xs text-gray-500">Title</p><p className="text-sm font-medium">{viewExpense.title}</p></div>
              <div><p className="text-xs text-gray-500">Amount</p><p className="text-sm font-bold">${viewExpense.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p></div>
              <div><p className="text-xs text-gray-500">Category</p><p className="text-sm">{viewExpense.category}</p></div>
              <div><p className="text-xs text-gray-500">Date</p><p className="text-sm">{new Date(viewExpense.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p></div>
              <div><p className="text-xs text-gray-500">Submitted By</p><p className="text-sm">{viewExpense.submittedBy}</p></div>
              <div><p className="text-xs text-gray-500">Status</p><p className="text-sm">{viewExpense.status}</p></div>
            </div>
            {viewExpense.description && (
              <div><p className="text-xs text-gray-500">Description</p><p className="text-sm text-gray-700">{viewExpense.description}</p></div>
            )}
            {viewExpense.rejectedReason && (
              <div className="bg-red-50 rounded-lg p-3">
                <p className="text-xs text-red-600 font-medium">Rejection Reason</p>
                <p className="text-sm text-red-700">{viewExpense.rejectedReason}</p>
              </div>
            )}
            {viewExpense.status === "Pending" && (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { handleApprove(viewExpense.id); setViewExpense(null); }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <CheckCircle2 size={16} /> Approve
                </button>
                <button
                  onClick={() => { setRejectModal(viewExpense.id); setViewExpense(null); }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <XCircle size={16} /> Reject
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal open={!!rejectModal} onClose={() => { setRejectModal(null); setRejectReason(""); }} title="Reject Expense" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Please provide a reason for rejecting this expense.</p>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Enter rejection reason..."
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 resize-none"
          />
          <div className="flex gap-3">
            <button
              onClick={handleReject}
              disabled={!rejectReason.trim()}
              className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
            >
              Reject Expense
            </button>
            <button
              onClick={() => { setRejectModal(null); setRejectReason(""); }}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
