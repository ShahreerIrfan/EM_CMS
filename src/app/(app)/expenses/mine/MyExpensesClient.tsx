"use client";

import { useState } from "react";
import { Trash2, Receipt } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { formatBDT } from "@/lib/currency";
import { getCategoryIcon } from "@/lib/categoryIcons";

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

export default function MyExpensesClient() {
  const { expenses, categories, deleteExpense } = useExpenses();
  const { showToast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteExpense(deleteId);
      showToast("Expense deleted successfully");
    } catch {
      showToast("Could not delete this expense", "error");
    }
    setDeleteId(null);
  }

  return (
    <div className="w-[95%] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Expense List</h1>
        <p className="text-sm text-gray-500 mt-1">
          Expenses you&apos;ve submitted. You can delete one only while it&apos;s still Pending.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {expenses.length === 0 ? (
          <div className="text-center py-14">
            <Receipt size={28} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">You haven&apos;t submitted any expenses yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Date</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Expense</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Category</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Amount</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Admin</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => {
                  const cat = categories.find((c) => c.name === exp.category);
                  return (
                    <tr key={exp.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {new Date(exp.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${cat?.color ?? "#6b7280"}15`, color: cat?.color ?? "#6b7280" }}
                          >
                            {getCategoryIcon(cat?.icon, 16)}
                          </div>
                          <p className="text-sm font-medium text-gray-900 truncate">{exp.title}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                          style={{ backgroundColor: `${cat?.color ?? "#6b7280"}15`, color: cat?.color ?? "#6b7280" }}
                        >
                          {exp.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-gray-900">{formatBDT(exp.amount)}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={exp.status} />
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {exp.status === "Approved" && (exp.approvedBy ?? "—")}
                        {exp.status === "Rejected" && (
                          <span className="text-red-600">{exp.rejectedReason ?? "Rejected"}</span>
                        )}
                        {exp.status === "Pending" && <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => setDeleteId(exp.id)}
                          disabled={exp.status !== "Pending"}
                          title={exp.status !== "Pending" ? "Only a pending expense can be deleted" : "Delete expense"}
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                        >
                          <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
