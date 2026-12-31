"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, Save, X } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useSession } from "@/context/SessionContext";
import { useToast } from "@/components/ui/Toast";

export default function AddExpensePage() {
  const router = useRouter();
  const { addExpense, categories } = useExpenses();
  const { showToast } = useToast();
  const session = useSession();
  const submittedBy = session.role === "employee" ? session.name : session.email;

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
    </div>
  );
}
