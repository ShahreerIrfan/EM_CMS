"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  ArrowUpDown,
  Eye,
  Pencil,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  Building2,
  Megaphone,
  Plane,
  Zap,
  Monitor,
  UtensilsCrossed,
  Package,
  Users,
  X,
} from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import type { Expense } from "@/types/expense";

const ITEMS_PER_PAGE = 8;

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
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

export default function ExpenseListPage() {
  const router = useRouter();
  const { expenses, categories, deleteExpense, updateExpense } = useExpenses();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "amount" | "title">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewExpense, setViewExpense] = useState<Expense | null>(null);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...expenses];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.submittedBy.toLowerCase().includes(q)
      );
    }
    if (filterCategory) result = result.filter((e) => e.category === filterCategory);
    if (filterStatus) result = result.filter((e) => e.status === filterStatus);

    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "date") cmp = a.date.localeCompare(b.date);
      else if (sortBy === "amount") cmp = a.amount - b.amount;
      else cmp = a.title.localeCompare(b.title);
      return sortOrder === "desc" ? -cmp : cmp;
    });
    return result;
  }, [expenses, search, filterCategory, filterStatus, sortBy, sortOrder]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function toggleSort(field: "date" | "amount" | "title") {
    if (sortBy === field) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else { setSortBy(field); setSortOrder("desc"); }
  }

  function handleDelete() {
    if (deleteId) {
      deleteExpense(deleteId);
      showToast("Expense deleted successfully");
      setDeleteId(null);
    }
  }

  function handleEditSave() {
    if (editExpense) {
      updateExpense(editExpense.id, editExpense);
      showToast("Expense updated successfully");
      setEditExpense(null);
    }
  }

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expense List</h1>
          <p className="text-sm text-gray-500 mt-1">
            {filtered.length} expense{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <button
          onClick={() => router.push("/expenses/add")}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] text-white rounded-lg transition-colors text-sm font-medium shadow-sm"
        >
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by title, description, or submitter..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X size={14} className="text-gray-400" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
              showFilters || filterCategory || filterStatus
                ? "border-[#1a7a4c] text-[#1a7a4c] bg-[#1a7a4c]/5"
                : "border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Filter size={16} /> Filters
            {(filterCategory || filterStatus) && (
              <span className="bg-[#1a7a4c] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {(filterCategory ? 1 : 0) + (filterStatus ? 1 : 0)}
              </span>
            )}
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <Download size={16} /> Export
          </button>
        </div>

        {showFilters && (
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => { setFilterCategory(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20"
              >
                <option value="">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setFilterCategory(""); setFilterStatus(""); setPage(1); }}
                className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">
                  <button onClick={() => toggleSort("date")} className="flex items-center gap-1 hover:text-gray-700">
                    Date <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">
                  <button onClick={() => toggleSort("title")} className="flex items-center gap-1 hover:text-gray-700">
                    Expense <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">
                  <button onClick={() => toggleSort("amount")} className="flex items-center gap-1 hover:text-gray-700">
                    Amount <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Submitted By</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                    No expenses found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginated.map((expense) => {
                  const catIcon = categoryIconMap[expense.category] || <Package size={14} />;
                  const cat = categories.find((c) => c.name === expense.category);
                  return (
                    <tr key={expense.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-medium text-gray-900">{expense.title}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">{expense.description}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                          style={{ backgroundColor: `${cat?.color}15`, color: cat?.color }}
                        >
                          {catIcon} {expense.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-gray-900">
                        ${expense.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">{expense.submittedBy}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={expense.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="relative">
                          <button
                            onClick={() => setActionMenuId(actionMenuId === expense.id ? null : expense.id)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <MoreHorizontal size={16} className="text-gray-400" />
                          </button>
                          {actionMenuId === expense.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActionMenuId(null)} />
                              <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-36 z-20">
                                <button
                                  onClick={() => { setViewExpense(expense); setActionMenuId(null); }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                  <Eye size={14} /> View
                                </button>
                                <button
                                  onClick={() => { setEditExpense({ ...expense }); setActionMenuId(null); }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                  <Pencil size={14} /> Edit
                                </button>
                                <button
                                  onClick={() => { setDeleteId(expense.id); setActionMenuId(null); }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    p === page ? "bg-[#1a7a4c] text-white" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      <Modal open={!!viewExpense} onClose={() => setViewExpense(null)} title="Expense Details" maxWidth="max-w-lg">
        {viewExpense && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Title</p>
                <p className="text-sm font-medium text-gray-900">{viewExpense.title}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Amount</p>
                <p className="text-sm font-bold text-gray-900">${viewExpense.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Category</p>
                <p className="text-sm text-gray-900">{viewExpense.category}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Date</p>
                <p className="text-sm text-gray-900">{new Date(viewExpense.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Submitted By</p>
                <p className="text-sm text-gray-900">{viewExpense.submittedBy}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <StatusBadge status={viewExpense.status} />
              </div>
            </div>
            {viewExpense.description && (
              <div>
                <p className="text-xs text-gray-500">Description</p>
                <p className="text-sm text-gray-700">{viewExpense.description}</p>
              </div>
            )}
            {viewExpense.rejectedReason && (
              <div className="bg-red-50 rounded-lg p-3">
                <p className="text-xs text-red-600 font-medium">Rejection Reason</p>
                <p className="text-sm text-red-700">{viewExpense.rejectedReason}</p>
              </div>
            )}
            {viewExpense.notes && (
              <div>
                <p className="text-xs text-gray-500">Notes</p>
                <p className="text-sm text-gray-700">{viewExpense.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editExpense} onClose={() => setEditExpense(null)} title="Edit Expense" maxWidth="max-w-lg">
        {editExpense && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={editExpense.title}
                onChange={(e) => setEditExpense({ ...editExpense, title: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={editExpense.amount}
                  onChange={(e) => setEditExpense({ ...editExpense, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={editExpense.category}
                  onChange={(e) => setEditExpense({ ...editExpense, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={editExpense.date}
                onChange={(e) => setEditExpense({ ...editExpense, date: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={editExpense.description}
                onChange={(e) => setEditExpense({ ...editExpense, description: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleEditSave}
                className="flex-1 px-4 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] text-white rounded-lg text-sm font-medium transition-colors"
              >
                Save Changes
              </button>
              <button
                onClick={() => setEditExpense(null)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
