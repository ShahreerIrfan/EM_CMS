"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, Save, X, Trash2, Receipt } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useSession } from "@/context/SessionContext";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { formatBDT } from "@/lib/currency";
import { getCategoryIcon } from "@/lib/categoryIcons";

const statusStyles: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-600",
  Approved: "bg-green-50 text-green-600",
  Rejected: "bg-red-50 text-red-600",
};

export default function AddExpensePage() {
  const router = useRouter();
  const { addExpense, deleteExpense, expenses, categories } = useExpenses();
  const { showToast } = useToast();
  const session = useSession();
  const submittedBy = session.role === "employee" ? session.name : session.email;
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    amount: "",
    category: "",
    date: "",
    notes: "",
  });

  useEffect(() => {
    // Deliberately deferred to an effect (not a lazy useState initializer):
    // reading new Date() during render would bake today's date into the
    // prerendered static shell (Next.js Cache Components flags this).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm((prev) => (prev.date ? prev : { ...prev, date: new Date().toISOString().split("T")[0] }));
  }, []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.amount || parseFloat(form.amount) <= 0) errs.amount = "Valid amount is required";
    if (!form.category) errs.category = "Category is required";
    if (!form.date) errs.date = "Date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    await addExpense({
      title: form.title,
      description: form.description,
      amount: parseFloat(form.amount),
      category: form.category,
      date: form.date,
      status: "Pending",
      submittedBy,
      notes: form.notes,
    });
    showToast("Expense added successfully!");
    if (session.role === "employee") {
      setForm({ title: "", description: "", amount: "", category: "", date: form.date, notes: "" });
    } else {
      router.push("/expenses/list");
    }
  }

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  }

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
      {session.role === "admin" && (
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
        >
          <ArrowLeft size={16} /> Back
        </button>
      )}

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Add New Expense</h1>
        <p className="text-sm text-gray-500 mb-6">
          Fill in the details below to submit a new expense. Submitted by <span className="font-medium text-gray-700">{submittedBy}</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Expense Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="e.g., Office Supplies"
                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] ${
                  errors.title ? "border-red-300" : "border-gray-200"
                }`}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Amount (৳) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">৳</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.amount}
                  onChange={(e) => update("amount", e.target.value)}
                  placeholder="0.00"
                  className={`w-full pl-7 pr-3.5 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] ${
                    errors.amount ? "border-red-300" : "border-gray-200"
                  }`}
                />
              </div>
              {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] bg-white ${
                  errors.category ? "border-red-300" : "border-gray-200"
                }`}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] ${
                  errors.date ? "border-red-300" : "border-gray-200"
                }`}
              />
              {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Brief description of the expense..."
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Receipt / Attachment</label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-[#1a7a4c]/30 transition-colors cursor-pointer">
              <Upload size={24} className="mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">Drag & drop files here, or click to browse</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, PDF up to 5MB</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Additional Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Any additional notes..."
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] resize-none"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] text-white rounded-lg transition-colors text-sm font-medium"
            >
              <Save size={16} /> Submit Expense
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="flex items-center gap-2 px-6 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <X size={16} /> Cancel
            </button>
          </div>
        </form>
      </div>

      {session.role === "employee" && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mt-6">
          <h2 className="text-lg font-bold text-gray-900 mb-1">My Submitted Expenses</h2>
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
      )}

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
