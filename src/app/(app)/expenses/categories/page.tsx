"use client";

import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import type { Category } from "@/types/expense";
import { formatBDT } from "@/lib/currency";
import { iconOptions, getCategoryIcon } from "@/lib/categoryIcons";

const colorOptions = [
  "#1a7a4c", "#3b82f6", "#f59e0b", "#8b5cf6", "#06b6d4",
  "#ec4899", "#ef4444", "#6b7280", "#f97316", "#14b8a6",
];

export default function CategoriesPage() {
  const { categories, expenses, addCategory, updateCategory, deleteCategory, isCategoryInUse } = useExpenses();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", color: "#1a7a4c", icon: "Tag", budget: "" });
  const [formError, setFormError] = useState("");

  const categoryStats = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    expenses.forEach((e) => {
      const stat = map.get(e.category) || { count: 0, total: 0 };
      stat.count++;
      stat.total += e.amount;
      map.set(e.category, stat);
    });
    return map;
  }, [expenses]);

  function openAdd() {
    setEditingId(null);
    setForm({ name: "", color: "#1a7a4c", icon: "Tag", budget: "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(cat: Category) {
    setEditingId(cat.id);
    setForm({ name: cat.name, color: cat.color, icon: cat.icon, budget: cat.budget?.toString() || "" });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave() {
    const name = form.name.trim();
    if (!name) {
      setFormError("Category name is required");
      return;
    }
    const payload = {
      name,
      color: form.color,
      icon: form.icon,
      budget: form.budget ? parseFloat(form.budget) : undefined,
    };

    const ok = editingId ? await updateCategory(editingId, payload) : await addCategory(payload);
    if (!ok) {
      setFormError("A category with this name already exists");
      return;
    }
    showToast(editingId ? "Category updated successfully" : "Category added successfully");
    setModalOpen(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    const ok = await deleteCategory(deleteId);
    if (!ok) {
      showToast("Cannot delete category with existing expenses", "error");
    } else {
      showToast("Category deleted successfully");
    }
    setDeleteId(null);
  }

  return (
    <div className="max-w-[1000px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expense Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage the taxonomy used to classify expenses. Add, rename, or remove categories dynamically.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] text-white rounded-lg transition-colors text-sm font-medium shadow-sm"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Tag size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500">No categories yet. Add your first one to start classifying expenses.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => {
            const stat = categoryStats.get(cat.name) || { count: 0, total: 0 };
            const budgetPercent = cat.budget ? Math.min((stat.total / cat.budget) * 100, 100) : 0;
            const inUse = isCategoryInUse(cat.id);
            return (
              <div key={cat.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                    >
                      {getCategoryIcon(cat.icon, 20)}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">{cat.name}</h3>
                      <p className="text-xs text-gray-500">{stat.count} expenses</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(cat)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                      <Pencil size={14} className="text-gray-400" />
                    </button>
                    <button
                      onClick={() => setDeleteId(cat.id)}
                      disabled={inUse}
                      title={inUse ? "Category has expenses and cannot be deleted" : "Delete category"}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                    >
                      <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500">Spent</span>
                  <span className="font-semibold text-gray-900">{formatBDT(stat.total)}</span>
                </div>

                {cat.budget && (
                  <>
                    <div className="w-full bg-gray-100 rounded-full h-2 mb-1.5">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${budgetPercent}%`,
                          backgroundColor: budgetPercent > 90 ? "#ef4444" : budgetPercent > 70 ? "#f59e0b" : cat.color,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{budgetPercent.toFixed(0)}% used</span>
                      <span>Budget: {formatBDT(cat.budget)}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Category" : "Add New Category"}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => { setForm({ ...form, name: e.target.value }); setFormError(""); }}
              placeholder="e.g., Office Supplies"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c] ${
                formError ? "border-red-300" : "border-gray-200"
              }`}
            />
            {formError && <p className="text-xs text-red-500 mt-1">{formError}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Monthly Budget (৳, optional)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">৳</span>
              <input
                type="number"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                placeholder="0.00"
                className="w-full pl-7 pr-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a7a4c]/20 focus:border-[#1a7a4c]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Color</label>
            <div className="flex gap-2">
              {colorOptions.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-8 h-8 rounded-lg transition-all ${form.color === c ? "ring-2 ring-offset-2 ring-gray-400 scale-110" : "hover:scale-105"}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Icon</label>
            <div className="flex flex-wrap gap-2">
              {iconOptions.map((opt) => (
                <button
                  key={opt.name}
                  onClick={() => setForm({ ...form, icon: opt.name })}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all border ${
                    form.icon === opt.name
                      ? "border-[#1a7a4c] bg-[#1a7a4c]/5 text-[#1a7a4c]"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  <opt.Icon size={18} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={!form.name.trim()}
              className="flex-1 px-4 py-2.5 bg-[#1a7a4c] hover:bg-[#145c39] disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
            >
              {editingId ? "Save Changes" : "Add Category"}
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message="Are you sure you want to delete this category? Categories with existing expenses cannot be deleted."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
