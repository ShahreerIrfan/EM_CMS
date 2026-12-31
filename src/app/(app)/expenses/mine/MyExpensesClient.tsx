"use client";

import { useState } from "react";
import { Trash2, Receipt } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { formatBDT } from "@/lib/currency";
import { getCategoryIcon } from "@/lib/categoryIcons";

const statusStyles: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-600",
  Approved: "bg-green-50 text-green-600",
  Rejected: "bg-red-50 text-red-600",
};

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
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-1">My Expense List</h1>
        <p className="text-sm text-gray-500 mb-5">
          Expenses you&apos;ve submitted. You can delete one only while it&apos;s still Pending.
        </p>

        {expenses.length === 0 ? (
          <div className="text-center py-10">
            <Receipt size={28} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">You haven&apos;t submitted any expenses yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {expenses.map((exp) => {
              const cat = categories.find((c) => c.name === exp.category);
              return (
                <div key={exp.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${cat?.color ?? "#6b7280"}15`, color: cat?.color ?? "#6b7280" }}
                    >
                      {getCategoryIcon(cat?.icon, 16)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{exp.title}</p>
                      <p className="text-xs text-gray-500">{exp.category} · {exp.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-gray-900">{formatBDT(exp.amount)}</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusStyles[exp.status]}`}>
                      {exp.status}
                    </span>
                    <button
                      onClick={() => setDeleteId(exp.id)}
                      disabled={exp.status !== "Pending"}
                      title={exp.status !== "Pending" ? "Only a pending expense can be deleted" : "Delete expense"}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                    >
                      <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              );
            })}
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
